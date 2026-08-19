import { Module } from "@nestjs/common";
import { ChoiceService } from "./choice.service";
import { Choice } from "src/entities/choice.entity";
import { TypeOrmModule } from "@nestjs/typeorm";

@Module({
    imports: [
        TypeOrmModule.forFeature([Choice]),
    ],
    providers: [ChoiceService],
    exports: [ChoiceService]
})

export class ChoiceModule {}
