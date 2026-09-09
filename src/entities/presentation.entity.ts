import { Column, CreateDateColumn, DeleteDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { User } from "./user.entity";
import { PresentationStatus } from "src/entities/enums/presentation-status.enum";
import { PresentationItem } from "./presentationItem.entity";
import { Session } from "./session.entity";


@Entity()
export class Presentation {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 255 })
    title: string;

    @Column({ 
        type: "text",
        nullable: true 
    })
    description: string;

    @Column({ 
        type: 'enum',
        enum: PresentationStatus, 
        default: PresentationStatus.DRAFT 
    })
    status: PresentationStatus;

    @Index()
    @ManyToOne(() => User, (user) => user.presentations, {
        nullable: false,
    })
    @JoinColumn({ name: "ownerId" })
    owner: User;

    @OneToMany(() => PresentationItem, presentationItem => presentationItem.presentation, {
        cascade: true,
    })
    presentationItems: PresentationItem[];

    @OneToMany(() => Session, (session) => session.presentation)
    sessions: Session[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;

    @Column({ nullable: true })
    thumbnailUrl: string;
}
