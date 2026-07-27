import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Question } from "./question.entity";


@Entity()
export class Choice {
    
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    content: string;

    @Column({
        default: false,
    })
    isCorrect: boolean;

    @ManyToOne(() => Question, (question) => question.choices, {
        nullable: false,
        onDelete: "CASCADE"
    })
    @JoinColumn({ name: "questionId" })
    question: Question;
}
