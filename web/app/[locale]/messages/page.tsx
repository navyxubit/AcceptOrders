"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  ChatBubbleLeftRightIcon,
  MagnifyingGlassIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";

const conversations = [
  { id: "C001", name: "EcoCart Inc.", lastMsg: "Thanks! The logo looks perfect. I'll review the brand guidelines now.", time: "5m ago", unread: 2, avatar: "EC" },
  { id: "C002", name: "Alex Chen", lastMsg: "I've uploaded the revised mockups. Let me know what you think.", time: "1h ago", unread: 0, avatar: "AC" },
  { id: "C003", name: "Sarah Kim", lastMsg: "Here's my proposal for the admin dashboard project.", time: "3h ago", unread: 1, avatar: "SK" },
];

export default function MessagesPage() {
  const t = useTranslations();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-surface-muted">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="bg-white rounded-card shadow-card overflow-hidden" style={{ height: "calc(100vh - 8rem)" }}>
            <div className="flex h-full">
              {/* Sidebar */}
              <div className="w-80 border-r border-slate-200 flex flex-col">
                <div className="p-4 border-b border-slate-200">
                  <h1 className="text-lg font-bold text-text-primary flex items-center gap-2">
                    <ChatBubbleLeftRightIcon className="w-5 h-5" /> Messages
                  </h1>
                  <div className="relative mt-3">
                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input type="text" placeholder="Search messages..." className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30" />
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {conversations.map((c) => (
                    <button key={c.id} onClick={() => setSelectedId(c.id)}
                      className={`w-full text-left px-4 py-3.5 border-b border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer ${selectedId === c.id ? "bg-primary-subtle" : ""}`}>
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-semibold text-text-secondary">{c.avatar}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-semibold text-text-primary">{c.name}</p>
                            <span className="text-xs text-text-muted">{c.time}</span>
                          </div>
                          <p className="text-xs text-text-secondary truncate mt-0.5">{c.lastMsg}</p>
                        </div>
                        {c.unread > 0 && (
                          <span className="w-5 h-5 bg-primary text-white text-xs rounded-full flex items-center justify-center flex-shrink-0">{c.unread}</span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Chat area */}
              <div className="flex-1 flex flex-col">
                {selectedId ? (
                  <>
                    <div className="p-4 border-b border-slate-200 flex items-center gap-3">
                      <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center">
                        <span className="text-xs font-semibold text-text-secondary">
                          {conversations.find((c) => c.id === selectedId)?.avatar}
                        </span>
                      </div>
                      <p className="font-semibold text-sm text-text-primary">
                        {conversations.find((c) => c.id === selectedId)?.name}
                      </p>
                    </div>
                    <div className="flex-1 p-6 overflow-y-auto">
                      <div className="flex items-center justify-center h-full">
                        <div className="text-center">
                          <ChatBubbleLeftRightIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                          <p className="text-text-secondary text-sm">Select a conversation to start chatting</p>
                          <p className="text-text-muted text-xs mt-1">Real-time messaging coming soon</p>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 border-t border-slate-200">
                      <div className="flex items-center gap-3">
                        <input type="text" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Type a message..."
                          className="flex-1 px-4 py-2.5 border border-slate-200 rounded-button text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
                        <button disabled={!msg.trim()} className="px-5 py-2.5 bg-primary text-white font-semibold rounded-button hover:bg-primary-dark transition-colors cursor-pointer disabled:opacity-40 text-sm">Send</button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                      <ChatBubbleLeftRightIcon className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                      <p className="text-text-secondary font-medium">No conversation selected</p>
                      <p className="text-text-muted text-sm mt-1">Choose a conversation from the left</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
