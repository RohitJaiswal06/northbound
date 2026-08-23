import 'dotenv/config';
import express from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { createClient } from '@supabase/supabase-js';

const app = express();
app.use(express.json());

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

const ref = () => `NB-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

app.get('/api/trips', async (_req,res)=>{
  const {data,error}=await supabase.from('trips').select('*').eq('active',true).order('id');
  if(error) return res.status(500).json({error:error.message});
  res.json(data);
});

app.get('/api/trips/:slug', async (req,res)=>{
  const {data,error}=await supabase.from('trips').select('*').eq('slug',req.params.slug).single();
  if(error) return res.status(404).json({error:'Trip not found'});
  res.json(data);
});

app.post('/api/bookings', async (req,res)=>{
  const {trip_slug,customer_name,phone,email,travel_date,travellers=1,room_type='Triple Sharing',notes=''}=req.body;
  if(!trip_slug||!customer_name||!phone) return res.status(400).json({error:'Trip, name and phone are required.'});

  const {data:trip,error:tripError}=await supabase.from('trips').select('*').eq('slug',trip_slug).single();
  if(tripError) return res.status(404).json({error:'Trip not found.'});

  const amount = trip.deposit * Number(travellers);
  const booking_ref = ref();

  const {error:insertError}=await supabase.from('bookings').insert({
    booking_ref,trip_slug,customer_name,phone,email,travel_date,travellers,room_type,amount,notes
  });
  if(insertError) return res.status(500).json({error:insertError.message});

  try {
    const link=await razorpay.paymentLink.create({
      amount: amount*100,
      currency:'INR',
      accept_partial:false,
      description:`${trip.title} deposit — ${booking_ref}`,
      customer:{name:customer_name,contact:phone,email},
      reference_id:booking_ref,
      callback_url:`${process.env.PUBLIC_BASE_URL}/payment-success.html`,
      callback_method:'get',
      expire_by:Math.floor(Date.now()/1000)+86400
    });

    await supabase.from('bookings').update({razorpay_payment_link_id:link.id}).eq('booking_ref',booking_ref);
    res.json({booking_ref,payment_url:link.short_url,amount,trip:trip.title});
  } catch(e) {
    res.status(500).json({error:'Booking created, but payment link could not be generated.',booking_ref});
  }
});

app.get('/api/bookings/:ref', async(req,res)=>{
  const {data,error}=await supabase.from('bookings').select('*').eq('booking_ref',req.params.ref).single();
  if(error) return res.status(404).json({error:'Booking not found'});
  res.json(data);
});

app.post('/api/razorpay/webhook', async(req,res)=>{
  const signature=req.headers['x-razorpay-signature'];
  const expected=crypto.createHmac('sha256',process.env.RAZORPAY_KEY_SECRET).update(JSON.stringify(req.body)).digest('hex');
  if(signature && crypto.timingSafeEqual(Buffer.from(signature),Buffer.from(expected))){
    const p=req.body.payload?.payment_link?.entity;
    if(p?.reference_id) {
      await supabase.from('bookings').update({payment_status:p.status==='paid'?'paid':'pending',status:p.status==='paid'?'confirmed':'new'}).eq('booking_ref',p.reference_id);
    }
  }
  res.json({ok:true});
});

export default app;
