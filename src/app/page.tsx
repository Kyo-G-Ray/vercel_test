"use client"; // 👈 App RouterでHooksを使うために必須の宣言

import { useState } from "react";
import { api } from "~/trpc/react";

export default function Home() {
  const [text, setText] = useState("");
  
  // App Router用のキャッシュ管理ツール
  const utils = api.useUtils();

  // バックエンドからメッセージ一覧を取得
  const { data: messages, isLoading } = api.post.getMessages.useQuery();
  
  // 新しいメッセージを送信
  const addMessageMutation = api.post.addMessage.useMutation({
    onSuccess: async () => {
      setText(""); 
      await utils.post.getMessages.invalidate(); // 画面を自動更新
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addMessageMutation.mutate({ text });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="mx-auto max-w-md bg-white p-6 rounded-lg shadow-md">
        <h1 className="text-2xl font-bold mb-6 text-gray-800 text-center">爆速一言掲示板</h1>
        
        <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="いま何してる？"
            className="border border-gray-300 p-2 flex-grow rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
          />
          <button 
            type="submit" 
            disabled={addMessageMutation.isPending}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded disabled:bg-gray-400"
          >
            {addMessageMutation.isPending ? "送信中..." : "投稿"}
          </button>
        </form>

        {isLoading ? (
          <p className="text-gray-500 text-center">読み込み中...</p>
        ) : (
          <ul className="space-y-3">
            {messages?.map((msg) => (
              <li key={msg.id} className="border-b border-gray-100 pb-3 last:border-none text-black">
                <p className="text-gray-800">{msg.text}</p>
                <span className="text-xs text-gray-400">
                  {new Date(msg.created_at).toLocaleString("ja-JP")}
                </span>
              </li>
            ))}
            {messages?.length === 0 && (
              <p className="text-gray-400 text-center text-sm">最初の投稿をしてみよう！</p>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}