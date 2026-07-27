import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryColumn, UpdateDateColumn } from "typeorm";
import { Question } from "./question.entity";
import { Item } from "./item.entity";

@Entity()
export class Quiz {

    @PrimaryColumn()
    id: number;

    @OneToOne(() => Item, { onDelete: "CASCADE" })
    @JoinColumn({ name: "id" })
    item: Item;

    @Column()
    title: string;

    @Column()
    timeLimit: number;

    @Column({
        nullable: true,
        type: "text",
    })
    description: string;

    @Column({ default: false })
    shuffleQuestions: boolean;
    
    @Column({ default: false })
    shuffleChoices: boolean;

    @OneToMany(() => Question, (question) => question.quiz, { cascade: true })
    questions: Question[];
}