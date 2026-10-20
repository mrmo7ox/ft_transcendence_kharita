import { Injectable } from '@nestjs/common'

@Injectable()
export class AppService {
	serverHealth() {
		return {success: true, message: 'Kharita uploader is up and running', time: new Date().toLocaleTimeString()}
	}
}
