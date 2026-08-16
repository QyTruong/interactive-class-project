import { Body, Controller, Delete, ForbiddenException, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Req, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { UserService } from "./user.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { JwtAuthGuard } from "src/auth/guards/jwt-auth/jwt-auth.guard";
import { GetUser } from "src/auth/decorators/get-user.decorator";
import { User } from "src/entities/user.entity";


@Controller('users')
export class UserController {

    constructor(private userService: UserService) {}  

    @Get()
    getUsers() {
        return this.userService.findAll();
    }

    @UseGuards(JwtAuthGuard)
    @Get('profile')
    getProfile(@GetUser("id") id: number){
        return this.userService.getProfile(id);
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    createUser(@Body() createUserDto: CreateUserDto) {
        console.log('DTO:', createUserDto);
        return this.userService.create(createUserDto);
    }

    @UseGuards(JwtAuthGuard)
    @Patch(':id')
    @HttpCode(HttpStatus.OK)
    updateUser(@Param('id', ParseIntPipe) id: number, @Body() updateUserDto: UpdateUserDto, @GetUser() currentUser: User) {
        console.log('CONTROLLER DTO:', updateUserDto);
        
        if (id !== currentUser.id)
            throw new ForbiddenException('Bạn không có quyền chỉnh sửa tài khoản của người khác');
        
        return this.userService.update(id, updateUserDto);
    }

    @UseGuards(JwtAuthGuard)
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    deleteUser(@Param('id', ParseIntPipe) id: number) {
        this.userService.delete(id);
    }

    @UseGuards(JwtAuthGuard)
    @Patch(':id/restore') 
    @HttpCode(HttpStatus.OK)
    restoreUser(@Param('id', ParseIntPipe) id: number) {
        this.userService.restore(id);
    }
}