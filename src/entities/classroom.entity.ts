import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { User } from "./user.entity";
import { ClassroomMember } from "./classroom-member.entity";


@Entity()
export class Classroom {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column()
    joinCode: string;

    @CreateDateColumn({ type: 'datetime' })
    createdAt: Date;

    @OneToMany(() => ClassroomMember, (classroommember) => classroommember.classroom)
    classroomMembers: ClassroomMember[];
    
    @ManyToOne(() => User, (user) => user.classrooms)
    @JoinColumn({ name: 'ownerId' })
    owner: User;

}