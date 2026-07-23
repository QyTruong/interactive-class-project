import { IsEmail, IsOptional, IsString, Length, Matches } from "class-validator";


export class CreateUserDto {
    
    @IsString({ message: "First name must be string" })
    firstname: string;

    @IsString({ message: "Username must be string" })
    @Length(8, 100)
    username: string;
    
    @IsString({ message: "Last name must be string"})
    lastname: string;

    @IsEmail()
    email: string;

    @IsString()
    @IsOptional()
    avatarUrl: string;

    @IsString({ message: "Password must be string"})
    @Matches(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/)
    @Length(8, 100)
    password: string;
}