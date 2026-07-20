import { IsEmail, IsString } from "class-validator";


export class CreateUserDto {
    
    @IsString({ message: "First name must be string" })
    firstName: string;
    
    @IsString({ message: "Last name must be string"})
    lastName: string;

    @IsEmail()
    email: string;

    avatarUrl: string;
}