import { Module } from "@nestjs/common";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { User } from "src/entities/user.entity";
import { CloudinaryModule } from "src/cloudinary/cloudinary.module";


@Module({
    imports: [
        TypeOrmModule.forFeature([User]),
        CloudinaryModule
    ],
    controllers: [UserController],
    providers: [UserService],
    exports: [
        UserService
    ],
})
export class UserModule {}