import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Choice } from "./choice.entity";
import { Quiz } from "./quiz.entity";


@Entity()
@Index(["quiz", "position"], { unique: true })
export class Question {
    
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: "text" })
    content: string;

    @Column()
    position: number;

    @Column({ 
        nullable: true,
    })
    imageUrl?: string;

    @OneToMany(() => Choice, (choice) => choice.question, { cascade: true })
    choices: Choice[];
    
    @Index()
    @ManyToOne(() => Quiz, (quiz) => quiz.questions, {
        nullable: false,
        onDelete: "CASCADE"
    })
    @JoinColumn({ name: "quizId" })
    quiz: Quiz;
    
}