import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "src/entities/user.entity";
import { Not, Repository } from "typeorm";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import * as bcrypt from 'bcrypt';
import { UserProfileDto } from "./dto/profile-user.dto";



@Injectable()
export class UserService {

    constructor(
        @InjectRepository (User) private userRepo: Repository<User>,
    ) {}

    async findAll(){
        return await this.userRepo.find();
    }

    async findByUsername(username: string){
        return await this.userRepo.findOne({
            where: { username }
        })
    }

    async findById(id: number): Promise<User | null>{
        return await this.userRepo.findOne({
            where: { id }
        })
    }

    async getProfile(id: number){
        const user = await this.userRepo.findOneBy({
            id: id,
        });

        if (!user)
            throw new NotFoundException('User is not found');

        const profileDto = new UserProfileDto();

        profileDto.id = user.id;
        profileDto.username = user.username;
        profileDto.firstname = user.firstname;
        profileDto.lastname = user.lastname;
        profileDto.email = user.email;
        profileDto.avatarUrl = user.avatarUrl;
        profileDto.createdAt = user.createdAt;

        return profileDto;
    }

    async create(createUserDto : CreateUserDto) {
        const usernameExisted = await this.userRepo.exists({
            where: { username: createUserDto.username, },
        });
    
        if (usernameExisted) {
            throw new ConflictException('Username has already existed');
        }
    
        const emailExisted = await this.userRepo.exists({
            where: { email: createUserDto.email, },
        });
    
        if (emailExisted) {
            throw new ConflictException('Email has already existed');
        }

        const user = this.userRepo.create(createUserDto);

        return await this.userRepo.save(user);
    }


    async update(id: number, updateUserDto: UpdateUserDto) {
        const user = await this.userRepo.findOne({ where: { id } });
    
        if (!user) {
            throw new NotFoundException('User không tồn tại');
        }
    
        if (updateUserDto.username) {
            const usernameExists = await this.userRepo.exists({
                where: { username: updateUserDto.username, id: Not(id) },
            });
    
            if (usernameExists) {
                throw new ConflictException('Tên tài khoản đã tồn tại');
            }
        }
    
        if (updateUserDto.email) {
            const emailExists = await this.userRepo.exists({
                where: { email: updateUserDto.email, id: Not(id) },
            });
    
            if (emailExists) {
                throw new ConflictException('Email đã tồn tại');
            }
        }
    
        Object.assign(user, updateUserDto);
    
        if (updateUserDto.password) {
            user.password = await bcrypt.hash(updateUserDto.password, 10);
        }
    
        const savedUser = await this.userRepo.save(user);
    
        const { password, ...result } = savedUser;
        return result;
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