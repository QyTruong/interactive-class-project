import { Server } from "@hocuspocus/server";
import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";


@Injectable()
export class HocuspocusService implements OnModuleInit, OnModuleDestroy {
	
	private server: Server;

	private documentPermissions: Map<string, Set<string>> = new Map();

	onModuleInit() {
		this.server = new Server({
			port: 1234,
			
			onAuthenticate: async (data) => {
				const user = JSON.parse(data.token);
				const isHost = user.role === 'host';
				const documentName = data.documentName;

				if (!this.documentPermissions.has(documentName)){
					this.documentPermissions.set(documentName, new Set());
				}

				const hasPermission = this.documentPermissions.get(documentName)?.has(user.userId);
				
				return {
					user,
					readOnly: !isHost && !hasPermission
				}
			},

			onStateless: async ({ payload, document, connection }) => {
				if (connection.context.user.role === 'host'){
					const data = JSON.parse(payload);

					const documentName = document.name;
					const userIdChoosed = data.userIdChoosed;

					if (data.action === 'CAN_WRITE'){
						this.documentPermissions.get(documentName)?.add(userIdChoosed);
					}
					else if (data.action === 'READ_ONLY'){
						this.documentPermissions.get(documentName)?.delete(userIdChoosed);
					}

					document.connections.forEach((conn: any) => {
						if (String(conn.context?.user?.userId) === String(userIdChoosed)) {
							conn.readOnly = (data.action === 'READ_ONLY');
						}
					});

					const message = {
						type: 'PERMISSION_UPDATED',
						userIdChoosed: data.userIdChoosed,
						action: data.action
					}

					document.broadcastStateless(JSON.stringify(message));
				}
			}
		});

		this.server.listen();
	}
	

	onModuleDestroy() {
		if (this.server){
			this.server.destroy();
		}
	}

}