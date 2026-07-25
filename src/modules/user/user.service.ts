import { BadGatewayException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "src/entities/user.entity";
import { Not, Repository } from "typeorm";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import * as bcrypt from 'bcrypt';
import { UserProfileDto } from "./dto/profile-user.dto";
import { CloudinaryService } from "src/cloudinary/cloudinary.service";



@Injectable()
export class UserService {

    constructor(
        @InjectRepository (User) private userRepo: Repository<User>,
        private readonly cloudinaryService: CloudinaryService
    ) {}

    async findAll(){
        return await this.userRepo.find();
    }

    async findByUsername(username: string){
        return await this.userRepo.findOne({
            where: { username }
        })
    }

    async findById(id: number){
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
        profileDto.firstName = user.firstname;
        profileDto.lastName = user.lastname;
        profileDto.email = user.email;
        profileDto.avatarUrl = user.avatarUrl;
        profileDto.role = user.role;
        profileDto.createdAt = user.createdAt;

        return profileDto;
    }

    async create(createUserDto : CreateUserDto, file?: Express.Multer.File) {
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

        if (file){
            try {
                const res = await this.cloudinaryService.uploadFile(file);
                createUserDto.avatarUrl = res.secure_url;
            } catch (error){
                throw new BadGatewayException('Thumbnail upload failed');
            }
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
              throw new ConflictException('Username has already existed');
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
                throw new ConflictException('Email has already existed');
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