import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "src/entities/user.entity";
import { Not, Repository } from "typeorm";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import * as bcrypt from 'bcrypt';



@Injectable()
export class UserService {

    constructor(@InjectRepository (User) private userRepo: Repository<User>) {}

    async findAll(){
        return await this.userRepo.find();
    }

    async create(createUserDto : CreateUserDto) {
        const usernameExisted = await this.userRepo.exists({
            where: { username: createUserDto.username, },
        });
    
        if (usernameExisted) {
            throw new ConflictException('Username already exists');
        }
    
        const emailExisted = await this.userRepo.exists({
            where: { email: createUserDto.email, },
        });
    
        if (emailExisted) {
            throw new ConflictException('Email already exists');
        }
    

        const user = this.userRepo.create(createUserDto);

        return await this.userRepo.save(user);
    }


    async update(id: number, updateUserDto: UpdateUserDto) {
    
        const user = await this.userRepo.findOne({
            where: { id },
        });

        if (!user) {
            throw new NotFoundException('User is not found');
        }

        if (updateUserDto.username) {
            const usernameExists = await this.userRepo.exists({
                where: {
                    username: updateUserDto.username,
                    id: Not(id),
                },
            });
        
            if (usernameExists) {
              throw new ConflictException('Username already exists');
            }
        }

        if (updateUserDto.email) {
            const emailExists = await this.userRepo.exists({
                where: {
                    email: updateUserDto.email,
                    id: Not(id),
                },
            });
        
            if (emailExists) {
                throw new ConflictException('Email already exists');
            }
        }
    
        Object.assign(user, updateUserDto);
    
        if (updateUserDto.password) {
            user.password = await bcrypt.hash(updateUserDto.password, 10);
        }
    
        return await this.userRepo.save(user);
    }


    async delete(id: number) {

        const user = await this.userRepo.softDelete(id);
    
        if (user.affected === 0) {
          throw new NotFoundException('User is not found');
        }

    }

    async restore(id: number) {

        const user = await this.userRepo.restore(id);
    
        if (user.affected === 0) {
            throw new NotFoundException();
        }
    }
    
}