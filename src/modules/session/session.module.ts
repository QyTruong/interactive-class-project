import { TypeOrmModule } from "@nestjs/typeorm";
import { Session } from "src/entities/session.entity";
import { SessionService } from "./session.service";
import { Module } from "@nestjs/common";
import { SessionController } from "./session.controller";
import { Presentation } from "src/entities/presentation.entity";
import { Participant } from "src/entities/participant.entity";


@Module({
    imports: [
        TypeOrmModule.forFeature([Session, Presentation, Participant]),
    ],
    controllers: [SessionController],
    providers: [SessionService],
    exports: [SessionService]

})
export class SessionModule {}