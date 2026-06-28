import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { createClient } from "@supabase/supabase-js";
import * as dotenv from 'dotenv';
// import path from 'path';


dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL; 
const supabaseKey = process.env.SUPABASE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

export const postRouter = createTRPCRouter({
  // ① メッセージを全件取得する関数（フロントの getMessages に対応）
  getMessages: publicProcedure.query(async () => {
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .order("created_at", { ascending: false }); // 新しい順
    
    if (error) throw new Error(error.message);
    
    // フロント側で「msg.text」や「msg.created_at」として安全に読めるようにマッピング
    return data?.map((msg) => ({
      id: msg.id,
      text: msg.text,
      created_at: msg.created_at,
    })) ?? [];
  }),

  // ② 新しいメッセージを保存する関数（フロントの addMessage に対応）
  addMessage: publicProcedure
    .input(z.object({ text: z.string().min(1) })) // フロントから { text: ... } で受け取る
    .mutation(async ({ input }) => {
      const { data, error } = await supabase
        .from("messages")
        .insert([{ text: input.text }]);
      
      if (error) throw new Error(error.message);
      return data;
    }),
});