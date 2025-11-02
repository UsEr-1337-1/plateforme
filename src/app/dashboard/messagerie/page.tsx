// Fichier: src/app/dashboard/messagerie/page.tsx
"use client";

import { useState, useEffect, FormEvent, useRef } from 'react';
import { RoleUtilisateur } from '@prisma/client';

// --- Types ---
interface Contact {
  id: string;
  nom: string;
  prenom: string;
  role: RoleUtilisateur;
}

interface Message {
  id: string;
  contenu: string;
  date_envoi: string;
  senderId: string;
  sender: {
    nom: string;
    prenom: string;
  };
}

// --- Composant Principal ---
export default function MessageriePage() {
  const [contacts, setContacts]       = useState<Contact[]>([]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [messages, setMessages]       = useState<Message[]>([]);
  const [newMessage, setNewMessage]   = useState('');
  
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [isSending, setIsSending]     = useState(false);
  const [error, setError]             = useState<string | null>(null);

  const messagesEndRef = useRef<null | HTMLDivElement>(null); // Pour scroller en bas

  // --- Fonctions de chargement ---

  // 1. Charger la liste des contacts (Prof ou Étudiants)
  useEffect(() => {
    async function loadContacts() {
      setLoadingContacts(true);
      try {
        const res = await fetch('/api/messagerie/contacts');
        if (!res.ok) throw new Error('Échec du chargement des contacts');
        const data = await res.json();
        setContacts(data);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoadingContacts(false);
      }
    }
    loadContacts();
  }, []);

  // 2. Charger les messages quand on clique sur un contact
  const handleSelectContact = async (contact: Contact) => {
    setSelectedContact(contact);
    setLoadingMessages(true);
    setError(null);
    try {
      const res = await fetch(`/api/messagerie/${contact.id}`);
      if (!res.ok) throw new Error('Échec du chargement des messages');
      const data = await res.json();
      setMessages(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoadingMessages(false);
    }
  };

  // 3. Faire défiler vers le bas quand de nouveaux messages arrivent
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);


  // --- Fonction d'envoi ---
  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedContact) return;

    setIsSending(true);
    try {
      const res = await fetch('/api/messagerie', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientId: selectedContact.id,
          contenu: newMessage,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Échec de l\'envoi');
      }

      // Ajouter le nouveau message à la liste (optimiste)
      setMessages([...messages, data]);
      setNewMessage(''); // Vider le champ

    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSending(false);
    }
  };


  // --- Rendu (HTML) ---
  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]"> {/* Hauteur pleine (moins padding) */}
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Messagerie
      </h1>
      
      {error && <p className="p-3 mb-4 text-sm text-red-800 bg-red-100 rounded-md">{error}</p>}

      <div className="flex-1 flex bg-white rounded-lg shadow-md overflow-hidden">
        
        {/* Colonne 1: Liste des Contacts */}
        <div className="w-1/3 border-r border-gray-200 overflow-y-auto">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800">Contacts</h2>
          </div>
          {loadingContacts && <p className="p-4 text-gray-500">Chargement...</p>}
          <nav>
            {contacts.map(contact => (
              <button
                key={contact.id}
                onClick={() => handleSelectContact(contact)}
                className={`w-full text-left p-4 border-b border-gray-100 hover:bg-gray-50 ${selectedContact?.id === contact.id ? 'bg-indigo-50' : ''}`}
              >
                <div className="font-medium text-gray-900">{contact.prenom} {contact.nom}</div>
                <div className="text-sm text-gray-500">{contact.role}</div>
              </button>
            ))}
          </nav>
        </div>

        {/* Colonne 2: Fenêtre de Chat */}
        <div className="w-2/3 flex flex-col">
          
          {/* Si aucun contact n'est sélectionné */}
          {!selectedContact && (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-gray-500">Sélectionnez un contact pour démarrer une conversation.</p>
            </div>
          )}

          {/* Si un contact est sélectionné */}
          {selectedContact && (
            <>
              {/* En-tête du chat */}
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <h2 className="text-lg font-semibold text-gray-800">
                  {selectedContact.prenom} {selectedContact.nom}
                </h2>
              </div>

              {/* Zone des messages (AVEC CORRECTIONS) */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {loadingMessages && <p className="text-gray-500">Chargement des messages...</p>}
                
                {messages.map(msg => (
                  <div 
                    key={msg.id} 
                    // Aligner à droite si c'est moi qui envoie (senderId n'est PAS l'autre)
                    className={`flex ${msg.senderId === selectedContact.id ? 'justify-start' : 'justify-end'}`}
                  >
                    <div 
                      className={`p-3 rounded-lg max-w-xs ${
                        // Appliquer les bonnes couleurs
                        msg.senderId === selectedContact.id 
                          ? 'bg-gray-200 text-gray-900'     // Message de l'autre personne
                          : 'bg-indigo-600 text-white'      // Mon message
                      }`}
                    >
                      {msg.contenu}
                    </div>
                  </div>
                ))}
                {/* Élément vide pour forcer le scroll vers le bas */}
                <div ref={messagesEndRef} />
              </div>

              {/* Zone de saisie */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200 bg-gray-50">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Écrire un message..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-gray-900"
                    disabled={isSending}
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-gray-400"
                    disabled={isSending || !newMessage.trim()}
                  >
                    Envoyer
                  </button>
                </div>
              </form>
            </>
          )}

        </div>
      </div>
    </div>
  );
}