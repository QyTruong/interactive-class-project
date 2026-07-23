import { Role } from "src/entities/enums/role.enum";
import { BeforeInsert, BeforeUpdate, Column, CreateDateColumn, DeleteDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import * as bcrypt from 'bcrypt';
import { Classroom } from "./classroom.entity";
import { Exclude } from "class-transformer";

@Entity()
export class User {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    username: string

    @Exclude({ toPlainOnly: true })
    @Column()
    password: string

    @Column()
    firstname: string

    @Column()
    lastname: string

    @Column({ unique: true })
    email: string

    @Column({ nullable: true })
    avatarUrl: string

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;

    @Column({ type: 'enum', enum: Role, default: Role.USER, })
    role: Role;

    @Column({ nullable: true })
    hashedRefreshToken: string;

    @OneToMany(() => Classroom, (classroom) => classroom.owner)
    classrooms: Classroom[];

    // @OneToMany(() => ClassroomMember, (classroommember) => classroommember.user)
    // classroomMembers: ClassroomMember[];

    @BeforeInsert()
    async hashPassword() {
        this.password = await bcrypt.hash(this.password, 10);
    }
}