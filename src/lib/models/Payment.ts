import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface PaymentDocument extends Document {
    userId: Types.ObjectId;
    razorpay_order_id: string;
    razorpay_payment_id?: string;
    signature?: string;
    status: 'created' | 'captured' | 'failed';
    amount: number;
    createdAt: Date;
}

const PaymentSchema = new Schema<PaymentDocument>(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        razorpay_order_id: { type: String, unique: true, sparse: true },
        razorpay_payment_id: { type: String },
        signature: { type: String },
        status: {
            type: String,
            enum: ['created', 'captured', 'failed'],
            default: 'created',
        },
        amount: { type: Number, required: true },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

// Indexes
PaymentSchema.index({ razorpay_order_id: 1 }, { unique: true, sparse: true });
PaymentSchema.index({ userId: 1 });

const Payment: Model<PaymentDocument> =
    mongoose.models.Payment ?? mongoose.model<PaymentDocument>('Payment', PaymentSchema);

export default Payment;
