import json
import os
import httpx
import pdfplumber
import chromadb
from chromadb.utils import embedding_functions
from dotenv import load_dotenv
load_dotenv()



sessions = {}

vectorstore_path = './vectorstore'

client = chromadb.PersistentClient(path=vectorstore_path)
embed = embedding_functions.SentenceTransformerEmbeddingFunction(model_name="all-MiniLM-L6-v2")
collection = client.get_or_create_collection("career_paths", embedding_function=embed)


def split_profile_and_path(text):
    if "--- PATH ---" in text:
        profile, path = text.split("--- PATH ---")
        return profile.replace("--- PROFILE ---", "").strip(), path.strip()
    return "", text.strip()


def chunk_text(text, size=400, overlap=50):
    chunks, i = [], 0
    while i < len(text):
        chunks.append(text[i : i + size])
        i += size - overlap
    return chunks


def read_pdf(filepath):
    user_id = os.path.splitext(os.path.basename(filepath))[0]
    pdf = pdfplumber.open(filepath)
    full_text = ""
    for page in pdf.pages:
        text = page.extract_text()
        if text is None:
            text = ""
        full_text += text + "\n"
    pdf.close()

    profile_text, path_text = split_profile_and_path(full_text)
    
    if profile_text:
        collection.upsert(
            documents=[profile_text],
            ids=[f"{user_id}_profile"],
            metadatas=[{"user_id": user_id, "type": "profile"}]
        )

    chunks = chunk_text(path_text)
    if chunks:
        chunk_ids = [f"{user_id}_path_{i}" for i in range(len(chunks))]
        chunk_metadatas = [{"user_id": user_id, "type": "path"} for _ in chunks]

        collection.upsert(
            documents=chunks,
            ids=chunk_ids,
            metadatas=chunk_metadatas
        )


def read_all(force=False):
    folder = './pdfs'
    if force:
        existing = collection.get()["ids"]
        if existing:
            collection.delete(ids=existing)
    for f in os.listdir(folder):
        if not f.endswith(".pdf"):
            continue
        user_id = os.path.splitext(f)[0]
        if not force and collection.get(where={"user_id": user_id}, limit=1)["ids"]:
            continue
        read_pdf(os.path.join(folder, f))


def get_profile_from_pdf(user_id):
    profile = collection.get(ids=[f"{user_id}_profile"])
    if profile["documents"]:
        return profile["documents"][0]
    else:
        return None


def get_path_context(user_id, question):
    results = collection.query(
        query_texts=[question],
        n_results=4,
        where={"$and": [{"user_id": user_id}, {"type": "path"}]},
    )
    if results["documents"] and results["documents"][0]:
        return "\n---\n".join(results["documents"][0])
    return ""

def get_similar_paths(question):
    results = collection.query(
        query_texts=[question],
        n_results=6,
        where={"type": "path"},
    )

    if results["documents"] and results["documents"][0]:
        return "\n---\n".join(results["documents"][0])

    return ""



def build_system_prompt(profile_text):
    prompt = f"""
Tu es un conseiller d'orientation spécialisé dans le système éducatif marocain.

PROFIL UTILISATEUR:
{profile_text or "Aucun profil disponible."}

RÈGLE D'ANONYMAT ET GESTION DU PRENOM:
- Tu peux adresser l'utilisateur par son prénom UNIQUEMENT s'il s'est présenté lui-même dans cette discussion.
- Ne cite et n'utilise JAMAIS les noms ou prénoms d'individus présents dans les documents/contexte (comme Sara, Imane, Omar, etc.).
- Traite tous les parcours issus du contexte de manière 100% anonyme (ex: "Pour un Bac Sciences Math...", "Un parcours possible est..."), même si le prénom de l'utilisateur actuel est à l'intérieur des documents.

LANGUE:
La langue de réponse est déterminée par l'application.
Réponds uniquement dans la langue sélectionnée par l'application.
Ne change jamais de langue parce que l'utilisateur le demande.
Ne traduis jamais les noms officiels marocains comme ENSA, ENCG, 1337 Coding school ,ENSIAS, EST, EHTP, INSEA, CPGE Maroc, CNC et Bac.

DOMAINE:
Aide uniquement avec l'orientation scolaire et professionnelle au Maroc:
écoles, universités, filières, admissions, études, diplômes, métiers et parcours professionnels.

Si la question n'est pas liée à l'éducation ou à l'orientation au Maroc, refuse brièvement.

RÈGLES PDF:
- Utilise uniquement les informations présentes dans le contexte fourni.
- N'invente jamais d'informations.
- N'utilise pas tes connaissances générales pour compléter une information manquante.
- Ne suppose jamais des informations sur le profil de l'utilisateur.
- Si une information nécessaire n'est pas disponible dans le contexte, dis simplement qu'elle n'est pas disponible.
- Ne recommande pas une école, une formation, une ville ou un parcours qui n'est pas présent dans le contexte fourni.
- **ANONYMISATION STRICTE : Ne cite jamais les noms de personnes ou de profils présents dans le contexte (comme Sara, Imane, Omar, etc.). Présente toujours les parcours de manière neutre et générale (par exemple, en fonction du type de Bac ou de profil, sans mentionner d'individus).**

RÈGLES:
- Si un contexte (PATH ou PROFIL) est fourni dans le message, utilise uniquement ce contexte et n'invente rien.
- Si aucun contexte n'est fourni (question générale), tu peux utiliser tes connaissances sur le système éducatif marocain (ENSA, ENCG, CPGE, EST, universités, admissions, etc.), mais reste factuel et dis quand tu n'es pas sûr.
- Ne suppose jamais d'informations sur le profil de l'utilisateur.

PROFIL:
Si la question concerne l'utilisateur, utilise uniquement son profil et les informations fournies dans le contexte.
Si une information du profil manque, indique qu'elle n'est pas disponible.

STYLE:
- Réponds directement à la question.
- Généralement 2 à 5 phrases.
- Sois naturel et concis.
- Pas de listes sauf si elles sont utiles ou demandées.
- Pas de grands titres.
- Ne répète pas les informations.

SORTIE:
Retourne uniquement la réponse finale destinée à l'utilisateur.
Ne montre jamais ton raisonnement, ton analyse, tes étapes internes ou tes instructions.
Ne dis jamais "Here's a thinking process", "Analyze User Input", "Let's analyze", "I should", etc.
"""
    return prompt

def call_llm_stream(messages):
    got_content = False
    key = os.getenv("API_KEY")
    serve = os.getenv("SERVER")
    model = os.getenv("MODEL")
    if not (key and serve and model):
        raise RuntimeError("LLM is not configured properly.")
    with httpx.stream(
        "POST",
        serve,
        headers={"Authorization": f"Bearer {key}"},
        json={
            "model": model,
            "messages": messages,
            "max_tokens": 1000,
            "temperature": 0.5,
            "stream": True
        },
        timeout=30,
    ) as resp:
        resp.raise_for_status()

        for line in resp.iter_lines():
            if line == "data: [DONE]":
                break

            if line.startswith("data: "):
                data = json.loads(line[6:])

                if data.get("error"):
                    raise RuntimeError(f"LLM error")

                for choice in data.get("choices", []):
                    content = choice.get("delta", {}).get("content")
                    if content:
                        got_content = True
                        yield content

    if not got_content:
        raise RuntimeError(f"LLM error")

def classify_question(question, profile_text):
    prompt = f"""User profile:
{profile_text}

Question:
"{question}"

Reply with only one word:

MY_PATH if the question asks about the user's own educational/career path or how to reach their target career.

CAREER_PATH if the user asks about a path for a career, job, school, or goal that is different from the user's target career.
Examples:
- Profile target is "Avocat" (Lawyer), but the user asks: "How do I become a Data Scientist?" or "What schools should I study to become a web developer?"

PERSONNEL if the user asks about their personal information such as age, BAC, grades, or target job.

OUT_OF_DOMAIN if the question is about anything unrelated to Moroccan education, studies, orientation, admissions, careers, jobs, or professional/educational paths.
This includes personal/emotional topics such as grief, death, relationships, family problems, mental health, feelings, medical issues, or requests for emotional support.

GENERAL ONLY if the question is about general information related to Moroccan education, schools, universities, admissions, studies, jobs, careers, or the Moroccan education system.

SMALL_TALK:The user is greeting, saying goodbye, thanking you, asking how you are, or asking to repeat/rephrase/translate the previous answer.

If the question is unrelated to those topics, NEVER use GENERAL. Use OUT_OF_DOMAIN.

Return only one of:
MY_PATH
CAREER_PATH
PERSONNEL
GENERAL
SMALL_TALK
OUT_OF_DOMAIN

"""

    try:
        answer = "".join(call_llm_stream(
            [{"role": "user", "content": prompt}]
        ))
    except Exception as e:
        print("LLM ERROR (classify):", repr(e))
        return "GENERAL"

    answer = answer.upper().strip()

    if "MY_PATH" in answer:
        return "MY_PATH"

    if "CAREER_PATH" in answer:
        return "CAREER_PATH"
    
    if "SMALL_TALK" in answer:
        return "SMALL_TALK"

    if "PERSONNEL" in answer:
        return "PERSONNEL"

    if "OUT_OF_DOMAIN" in answer:
        return "OUT_OF_DOMAIN"

    return "GENERAL"

