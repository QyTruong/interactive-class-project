import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcrypt';
import { UserService } from 'src/modules/user/user.service';
import { AuthJwtPayload } from './types/auth-jwtPayload';

@Injectable()
export class AuthService {

    constructor(private userService: UserService, private jwtService: JwtService){}

    async validateUser(username: string, password: string){
        const user = await this.userService.findByUsername(username);
        if (!user)
            throw new UnauthorizedException("Invalid username or password")

        const isPasswordMatched = await compare(password, user.password);        
        if (!isPasswordMatched)
            throw new UnauthorizedException("Invalid username or password")

        return { id : user.id, username: user.username}
    }

    async generateToken(userId: number, username: string){
        const payload: AuthJwtPayload = { subject: userId, username: username }
        return this.jwtService.sign(payload);
    }

}
