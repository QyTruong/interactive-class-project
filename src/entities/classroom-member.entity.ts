// import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
// import { User } from "./user.entity";
// import { Classroom } from "./classroom.entity";


// @Entity()
// export class ClassroomMember {
//     @PrimaryGeneratedColumn()
//     id: number;

//     @Column()
//     name: string;

//     @Column()
//     joinCode: string;

//     @CreateDateColumn({ type: 'datetime' })
//     createdAt: Date;

//     @ManyToOne(() => User, (user) => user.classroomMembers)
//     @JoinColumn({ name: 'userId' })
//     user: User;

//     @ManyToOne(() => Classroom, (classroom) => classroom.classroomMembers)
//     @JoinColumn({ name: 'classroomId' })
//     classroom: Classroom;
// }