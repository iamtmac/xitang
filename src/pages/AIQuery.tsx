import React, { useState, useRef, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { GoogleGenAI, Type } from "@google/genai";
import ReactMarkdown from 'react-markdown';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { Send, Bot, User, Sparkles, Loader2, BarChart2, Table as TableIcon } from 'lucide-react';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const COLORS = ['#141414', '#555555', '#888888', '#AAAAAA', '#CCCCCC'];

export const AIQuery: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant', content: string, data?: any, chartType?: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchAllData = async () => {
    const collections = ['assets', 'leases', 'projects', 'debts', 'trades', 'meetings'];
    const allData: any = {};
    
    for (const col of collections) {
      const snap = await getDocs(collection(db, col));
      allData[col] = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    }
    return allData;
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
      const data = await fetchAllData();
      
      const systemInstruction = `
        你是个西塘实业国资资产管理平台的智能助手。
        你可以访问以下模块的数据（JSON格式）：
        ${JSON.stringify(data, null, 2)}

        用户的提问是：${userMsg}

        请根据数据精准回答用户。
        如果回答涉及统计或对比，请优先考虑返回一段可以用于绘图的JSON数据。
        
        你的回答应包含两部分（如果适用）：
        1. 文本解释（Markdown格式）。
        2. 如果需要图表，请在回复末尾附带一个专门的JSON代码块，格式如下：
        {
          "type": "bar" | "pie" | "line",
          "data": [{"name": "...", "value": "..."}, ...],
          "title": "图表标题"
        }
        不要在文本中解释这个JSON，直接放在最后。
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: systemInstruction,
      });

      const text = response.text || '';
      
      let chartInfo: any = null;
      let cleanText = text;
      const jsonMatch = text.match(/\{[\s\S]*"data":[\s\S]*\}/);
      if (jsonMatch) {
        try {
          chartInfo = JSON.parse(jsonMatch[0]);
          cleanText = text.replace(jsonMatch[0], '').trim();
        } catch (e) {
          console.error("Failed to parse chart JSON", e);
        }
      }

      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: cleanText, 
        data: chartInfo?.data, 
        chartType: chartInfo?.type 
      }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: "抱歉，由于网络或数据权限问题，我暂时无法处理您的请求。" }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-serif italic tracking-tight">智能问数</h1>
          <p className="text-xs font-mono uppercase opacity-50 mt-1">Natural Language Data Assistant</p>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col min-h-0 overflow-hidden">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-8 bg-slate-50/30">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center space-y-6">
              <div className="w-20 h-20 bg-blue-50 text-brand-blue rounded-3xl flex items-center justify-center animate-pulse">
                <Sparkles size={40} />
              </div>
              <div className="text-center space-y-3">
                <p className="text-sm font-bold text-slate-900 border-b-2 border-brand-blue/20 pb-1">AI 智能助手已就绪</p>
                <p className="text-xs text-slate-500 max-w-xs leading-relaxed">基于实时业务数据，为您提供资产、项目、债务及供应链的全场景问答与分析。</p>
              </div>
            </div>
          )}
          
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                msg.role === 'user' ? 'bg-slate-200 text-slate-600' : 'bg-brand-blue text-white'
              }`}>
                {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
              </div>
              
              <div className={`space-y-4 max-w-[80%] ${msg.role === 'user' ? 'flex flex-col items-end' : ''}`}>
                <div className={`p-5 rounded-3xl text-sm leading-relaxed shadow-sm border ${
                  msg.role === 'user' 
                    ? 'bg-white border-slate-200 rounded-tr-none text-slate-800' 
                    : 'bg-white border-blue-100 rounded-tl-none text-slate-800'
                }`}>
                  <div className="prose prose-sm prose-slate max-w-none">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                </div>

                {msg.data && (
                  <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-lg w-full max-w-lg">
                    <p className="text-[10px] font-black uppercase text-slate-400 mb-6 tracking-widest flex items-center gap-2">
                       <div className="w-1.5 h-1.5 rounded-full bg-brand-blue"></div>
                       可视化统计详情
                    </p>
                    <div className="h-48 w-full">
                      {msg.chartType === 'pie' ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={msg.data} innerRadius={40} outerRadius={60} paddingAngle={5} dataKey="value">
                              {msg.data.map((entry: any, index: number) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={msg.data}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.05} />
                            <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                            <YAxis fontSize={10} axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                            <Tooltip cursor={{ fill: '#f8fafc' }} />
                            <Bar dataKey="value" fill="#2563eb" radius={[6, 6, 0, 0]} barSize={20} />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          
          {loading && (
            <div className="flex gap-4">
              <div className="w-10 h-10 bg-brand-blue text-white rounded-2xl flex items-center justify-center animate-pulse">
                <Bot size={20} />
              </div>
              <div className="p-5 bg-white border border-blue-50 rounded-3xl rounded-tl-none flex items-center gap-3 shadow-sm">
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-brand-blue rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-1.5 h-1.5 bg-brand-blue rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-1.5 h-1.5 bg-brand-blue rounded-full animate-bounce"></div>
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-brand-blue opacity-50">Deep Analyzing...</span>
              </div>
            </div>
          )}
        </div>

        <div className="p-8 border-t border-slate-100 bg-white">
          <div className="flex gap-4 relative">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="请输入指令：统计在建项目进度、分析下月还款计划..."
              className="flex-1 px-6 py-4 text-sm font-medium bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-brand-blue/10 focus:border-brand-blue focus:bg-white transition-all outline-none"
            />
            <button 
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="px-8 bg-brand-blue text-white rounded-2xl hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-blue-100 font-bold text-sm"
            >
              <Send size={18} />
              <span>发送</span>
            </button>
          </div>
          <div className="mt-4 flex gap-4 text-[10px] font-bold text-slate-400 overflow-x-auto whitespace-nowrap scrollbar-hide">
            <span className="border-r border-slate-200 pr-4 shrink-0 uppercase tracking-widest">推荐指令</span>
            <button onClick={() => setInput('汇总各厂房剩余租赁年限')} className="hover:text-brand-blue transition-colors"># 汇总各厂房剩余租赁年限</button>
            <button onClick={() => setInput('分析本年债务利率变动趋势')} className="hover:text-brand-blue transition-colors"># 分析本年债务利率变动趋势</button>
            <button onClick={() => setInput('查询西塘智造港2期整改任务')} className="hover:text-brand-blue transition-colors"># 查询西塘智造港2期整改任务</button>
          </div>
        </div>
      </div>
    </div>
  );
};
