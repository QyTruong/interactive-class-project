// import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
// import { User } from "./user.entity";
// import { PresentationStatus } from "src/entities/enums/presentation-status.enum";


// @Entity()
// export class Presentation {
//     @PrimaryGeneratedColumn()
//     id: number;

//     @Column()
//     title: string;

//     @Column({ nullable: true })
//     description: string;

//     @CreateDateColumn({ type: 'datetime' })
//     createdAt: Date;

//     @CreateDateColumn({ type: 'datetime' })
//     updatedAt: Date;

//     @Column({ type: 'enum', enum: PresentationStatus, default: PresentationStatus.DRAFT })
//     status: PresentationStatus;

// }