import {Document, model, Schema} from 'mongoose';
import {Day} from "./day.interface";

export const DaySchema: Schema = new Schema(
    {
        userId: {type: String, required: true},
        date: {type: String, required: true},
        note: {type: String, default: ''},
        habits: {type: Schema.Types.Mixed, default: {}},
        overrides: {type: Schema.Types.Mixed, default: {}},
    },
    {timestamps: true, minimize: false}
);

/* Un documento por día: el guardado es un upsert, y el índice único evita que
   dos pedidos simultáneos (la nota que se autoguarda y un hábito tildado) dejen
   dos documentos para la misma fecha. */
DaySchema.index({userId: 1, date: 1}, {unique: true, name: 'uniq_user_date'});

export const DayModel = model<Day & Document>('Day', DaySchema, 'days');
