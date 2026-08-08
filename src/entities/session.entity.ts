import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, Unique, UpdateDateColumn } from "typeorm";
import { SessionStatus } from "./enums/session-status.enum";
import { Presentation } from "./presentation.entity";
import { Participant } from "./participant.entity";


@Entity()
export class Session {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true, length: 10 })
    code: string;

    @Column({ 
        type: 'enum',
        enum: SessionStatus,
        default: SessionStatus.LIVE
    })
    status: SessionStatus;

    @ManyToOne(() => Presentation, {
        nullable: false,
        onDelete: "CASCADE",
    })
    @JoinColumn()
    presentation: Presentation;

    @OneToMany(() => Participant, participant => participant.session)
    participants: Participant[];

    @Column({
        default: 0,
    })
    indexh: number;

    @Column({
        default: 0,
    })
    indexv: number;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}