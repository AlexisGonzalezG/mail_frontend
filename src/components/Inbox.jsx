import React, { useEffect, useState, useRef } from 'react'; 
import api from '../api';
import { Mail, User, Send } from 'lucide-react';
import axios from 'axios'
import { Toaster, toast } from 'sonner';

const Inbox = () => {
    const [conversations, setConversations] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');

    const messagesEndRef = useRef(null);
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        selectConversations();
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const selectConversations = async (value = "") => {
        try {
            const searchTerm = value ? value.trim() : "";
            const res = await api.get(`/selectConversations?subject=${searchTerm}`);
            setConversations(res.data);
        } catch (err) {
            console.error("Error cargando conversaciones", err);
        }
    };

    const selectMessages = async (id) => {
        try {
            const res = await api.get(`/selectMessages/${id}`);
            setSelectedChat(res.data);
            setMessages(res.data.messages);
        } catch (err) {
            console.error("Error cargando mensajes", err);
        }
    };

    const insertMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            const res = await api.post('/insertMessage', {
                conversation_id: selectedChat.id,
                body: newMessage
            });
            setMessages([...messages, res.data]);
            setNewMessage('');
            selectConversations()   

        } catch (err) {
            console.error("Error enviando mensaje", err);
        }
    };

    const handleDeleteConversation = async (conv) => {
  
    try {
        const res = await api.delete(`/deleteConversation/${conv.id}`);
        toast.success(res.data.message); 
        selectConversations()   

    } catch (err) {
        
        if (err.response) {
            const mensaje = err.response.data.message || "Error al eliminar";
            toast.error(mensaje);
        } else {
            toast.error("Error de conexión con el servidor");
        }
    }
};

    return (
        <div className="flex h-screen bg-white font-sans text-gray-800">
            
            {/* Conversations */}
            <div className="w-1/3  flex flex-col">
                <div className="p-4 border-b flex justify-between items-center">
                    <h2 className="font-bold text-lg">Lista de mensajes</h2>
                    <button onClick={() => { localStorage.clear(); window.location.href='/login' }} className="text-xs text-red-500 hover:underline">Salir</button>
                </div>
                <div className="p-4 border-b flex justify-between items-center">
                    <input 
                            type="text" 
                            placeholder="Buscar..." 
                            className="w-full pl-4 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all shadow-sm"
                            onChange={(e) => { selectConversations(e.target.value); }}
                        />
                </div>
                <div className="flex-1 overflow-y-auto">
                    {conversations.map(conv => (
                    <div 
                        key={conv.id} onClick={() => selectMessages(conv.id)}
                        className={`p-4 cursor-pointer flex justify-between items-center  hover:bg-gray-50 ${selectedChat?.id === conv.id ? 'bg-blue-50' : ''}`}
                    >
                        <div className="truncate">
                        <p className="font-semibold truncate">{conv.subject || 'Sin Asunto'}</p>
                        <p className="text-xs text-gray-500 truncate">{conv.messages[0]?.body || '...'}</p>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); handleDeleteConversation(conv); }} className="text-gray-300 hover:text-red-500 px-2 text-xl">&times;</button>
                    </div>
                    ))}
                </div>
            </div>
            {/* Messages */}
            <div className="flex-1 flex flex-col bg-gray-50">
            {selectedChat ? (
                <>
                <div className="p-4 bg-white border-b font-bold text-center">{selectedChat.subject}</div>
                
                <div className="flex-1 p-4 overflow-y-auto space-y-3">
                    {messages.map(msg => {
                    const isMe = msg.user_id === JSON.parse(localStorage.getItem('user')).id;
                    return (
                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-3 rounded-lg shadow-sm text-sm ${isMe ? 'bg-blue-500 text-white' : 'bg-white border'}`}>
                            {msg.body}
                            <p className={`text-[9px] mt-1 opacity-70 ${isMe ? 'text-right' : ''}`}>{new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                        </div>
                        </div>
                    );
                    })}
                    <div ref={messagesEndRef} />
                </div>

                <form onSubmit={insertMessage} className="p-4 bg-white border-t flex gap-2">
                    <input value={newMessage} onChange={e => setNewMessage(e.target.value)} placeholder="Mensaje..." className="flex-1 border rounded-full px-4 py-2 outline-none focus:border-blue-400" />
                    <button className="bg-blue-500 text-white p-2 rounded-full hover:bg-blue-600"><Send size={20} /></button>
                </form>
                </>
            ) : (
                <div className="flex-1 flex items-center justify-center text-gray-400">Selecciona un chat</div>
            )}
            </div>
            {/* Toaster */}
            <Toaster position="top-right" richColors />

        </div>
    );
};

export default Inbox;