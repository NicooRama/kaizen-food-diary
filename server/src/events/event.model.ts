import {Document, model, Schema} from 'mongoose';
import {DiaryEvent} from "./event.interface";
import {EVENT_TYPES} from "../shared/meal.constants";

export const EventSchema: Schema = new Schema(
    {
        userId: {type: String, required: true},
        date: {type: String, required: true},
        time: {type: String, required: true},
        type: {type: String, enum: EVENT_TYPES, required: true},
        title: {type: String, default: ''},
        value: {type: String, default: ''},
        detail: {type: String, default: ''},
    },
    {timestamps: true}
);

EventSchema.index({userId: 1, date: 1}, {name: 'by_user_date'});
EventSchema.index({userId: 1, type: 1}, {name: 'by_user_type'});

export const EventModel = model<DiaryEvent & Document>('Event', EventSchema, 'events');
