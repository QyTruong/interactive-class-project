import { Role } from "src/entities/enums/role.enum";
import { BeforeInsert, Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import * as bcrypt from 'bcrypt';
import { Presentation } from "./presentation.entity";
import { Classroom } from "./classroom.entity";
import { ClassroomMember } from "./classroom-member.entity";

@Entity('users')
export class User {

    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    username: string

    @Column()
    password: string

    @Column()
    firstname: string

    @Column()
    lastname: string

    @Column()
    email: string

    @Column({ nullable: true })
    avatarUrl: string

    @CreateDateColumn()
    createdAt: Date;

    @Column({ type: 'enum', enum: Role, default: Role.USER, })
    role: Role;

    @OneToMany(() => Classroom, (classroom) => classroom.owner)
    classrooms: Classroom[];

    @OneToMany(() => ClassroomMember, (classroommember) => classroommember.user)
    classroomMembers: ClassroomMember[];

    @BeforeInsert()
    async hashPassword() {
        this.password = await bcrypt.hash(this.password, 10);
    }
}