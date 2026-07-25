import { Role } from "src/entities/enums/role.enum";

 

export class UserProfileDto {
    id: number;

    username: string;

    firstName: string;

    lastName: string;

    email: string;

    avatarUrl: string | null;

    role: Role;

    createdAt: Date;
}