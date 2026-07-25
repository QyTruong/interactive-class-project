import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Patch, Post, Req, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { UserService } from "./user.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { JwtAuthGuard } from "src/auth/guards/jwt-auth/jwt-auth.guard";
import { GetUser } from "src/auth/decorators/get-user.decorator";
import { FileInterceptor } from "@nestjs/platform-express";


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

    @UseInterceptors(FileInterceptor('avatar'))
    @Post()
    @HttpCode(HttpStatus.CREATED)
    createUser(@Body() createUserDto: CreateUserDto, @UploadedFile() file?: Express.Multer.File) {
        return this.userService.create(createUserDto, file);
    }

    @Patch(':id')
    @HttpCode(HttpStatus.OK)
    updateUser(@Param('id', ParseIntPipe) id: number, @Body() updateUserDto: UpdateUserDto) {
        return this.userService.update(id, updateUserDto);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    deleteUser(@Param('id', ParseIntPipe) id: number) {
        this.userService.delete(id);
    }

    @Patch(':id/restore') 
    @HttpCode(HttpStatus.OK)
    restoreUser(@Param('id', ParseIntPipe) id: number) {
        this.userService.restore(id);
    }
}