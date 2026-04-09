import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { X, Image as ImageIcon, Paperclip, Eye, Edit3, Download, UserPlus } from "lucide-react";
import api from "../../services/api";

// Mock users setup for the frontend
const MOCK_USERS = [
  { _id: "65001", name: "Gabriel Upegui" },
  { _id: "65002", name: "María Pía" },
  { _id: "65003", name: "Carlos López" },
];

export default function TaskEditModal({ isOpen, onClose, initialItem, onSave }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("To Do");
  const [attachments, setAttachments] = useState([]);
  const [assignees, setAssignees] = useState([]); // This will just hold user IDs or simple mock names 
  
  const [activeTab, setActiveTab] = useState("edit"); // "edit" | "preview"
  const [uploading, setUploading] = useState(false);
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      if (initialItem) {
        setName(initialItem.name || "");
        setDescription(initialItem.values?.description || "");
        setStatus(initialItem.status || "To Do");
        setAttachments(initialItem.values?.attachments || []);
        // In reality these come as Objects or IDs from backend
        setAssignees(initialItem.assignees || []);
      } else {
        setName("");
        setDescription("");
        setStatus("To Do");
        setAttachments([]);
        setAssignees([]);
      }
    }
  }, [isOpen, initialItem]);

  if (!isOpen) return null;

  const handleSave = async () => {
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      status,
      values: {
        ...(initialItem?.values || {}),
        description,
        attachments,
      },
      assignees,
    };
    await onSave(payload, initialItem?._id);
    onClose();
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("file", file);
      
      const res = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      
      const imgData = res.data;
      setAttachments(prev => [...prev, imgData]);
    } catch (err) {
      console.error(err);
      alert("Error al subir la imagen. Verifica tus credenciales de Cloudinary en el backend.");
    } finally {
      setUploading(false);
      e.target.value = null;
    }
  };

  const toggleAssignee = (userId) => {
    if (assignees.includes(userId)) {
      setAssignees(prev => prev.filter(id => id !== userId));
    } else {
      setAssignees(prev => [...prev, userId]);
    }
  };

  // Helper to force cloudinary download param
  const getDownloadUrl = (att) => {
    if (!att.url) return "#";
    return att.url.replace("/upload/", `/upload/fl_attachment:${att.original_filename}/`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[var(--card)] w-full max-w-4xl rounded-2xl shadow-xl border border-[var(--border)] overflow-hidden flex flex-col max-h-[95vh]">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between px-6 py-4 border-b border-[var(--border)] gap-4">
          <input 
            className="text-xl sm:text-2xl font-black bg-transparent border-none outline-none flex-1 text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Escribe el título de la tarea..."
          />
          <button onClick={onClose} className="p-2 -mr-2 rounded-xl text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] transition self-end sm:self-auto">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          
          {/* Metadata Row */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-[var(--muted-foreground)] font-semibold w-16">Estado</span>
              <select 
                value={status} 
                onChange={e => setStatus(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[var(--input)] text-sm border border-[var(--border)] outline-none focus:ring-2 ring-primary/30 font-medium"
              >
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done</option>
                <option value="Sin estado">Sin estado</option>
              </select>
            </div>
            
            <div className="flex items-center gap-2 relative group cursor-pointer">
               <span className="text-sm text-[var(--muted-foreground)] font-semibold flex items-center gap-1.5 hover:text-primary transition">
                 <UserPlus size={16} /> 
                 <span>Asignados: <span className="text-[var(--foreground)] font-bold">{assignees.length}</span></span>
               </span>
               <div className="absolute top-full left-0 mt-2 bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-xl p-2 flex flex-col gap-1 w-52 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 origin-top transform scale-95 group-hover:scale-100">
                  <p className="text-[10px] font-bold text-[var(--muted-foreground)] uppercase tracking-wider px-2 mb-1">Compañeros de entorno</p>
                  {MOCK_USERS.map(u => (
                    <label key={u._id} className="flex items-center gap-2.5 text-sm p-2 hover:bg-[var(--muted)] rounded-lg cursor-pointer transition">
                      <input 
                        type="checkbox" 
                        checked={assignees.includes(u._id)} 
                        onChange={() => toggleAssignee(u._id)} 
                        className="accent-primary w-4 h-4 cursor-pointer"
                      />
                      <span className="font-medium text-[var(--foreground)]">{u.name}</span>
                    </label>
                  ))}
               </div>
            </div>
          </div>

          {/* Description */}
          <div className="flex flex-col flex-1 min-h-[300px] border border-[var(--border)] rounded-2xl overflow-hidden shadow-sm bg-[var(--card)]">
            {/* Toolbar */}
            <div className="flex items-center gap-2 px-3 py-2 bg-[var(--sidebar-bg)] border-b border-[var(--border)]">
              <button 
                type="button"
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${activeTab === 'edit' ? 'bg-[var(--card)] text-[var(--foreground)] shadow-sm' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]'}`}
                onClick={() => setActiveTab("edit")}
              >
                <Edit3 size={14} /> Redactar
              </button>
              <button 
                type="button"
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${activeTab === 'preview' ? 'bg-[var(--card)] text-[var(--foreground)] shadow-sm' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]'}`}
                onClick={() => setActiveTab("preview")}
              >
                <Eye size={14} /> Vista Previa
              </button>
            </div>

            {/* Editor vs Preview */}
            <div className="flex-1 w-full bg-[var(--card)]">
               {activeTab === 'edit' ? (
                 <textarea 
                   className="w-full h-full p-5 bg-transparent border-none outline-none resize-none text-[15px] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] placeholder:opacity-70 leading-relaxed font-sans" 
                   placeholder="Añade una descripción más detallada... (Soporta sintaxis Markdown para negritas, listas, enlaces, etc.)"
                   value={description}
                   onChange={e => setDescription(e.target.value)}
                 />
               ) : (
                 <div className="w-full h-full p-5 overflow-y-auto text-[15px] text-[var(--foreground)] leading-relaxed [&>h1]:text-2xl [&>h1]:font-black [&>h1]:mb-3 [&>h2]:text-xl [&>h2]:font-bold [&>h2]:mb-2 [&>h3]:text-lg [&>h3]:font-bold [&>h3]:mb-2 [&>p]:mb-4 [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:mb-4 [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:mb-4 [&>li]:mb-1 [&>blockquote]:border-l-4 [&>blockquote]:border-primary/50 [&>blockquote]:pl-4 [&>blockquote]:italic [&>blockquote]:text-[var(--muted-foreground)] [&>blockquote]:my-3 [&_a]:text-primary [&_a]:underline [&_a]:font-medium [&>pre]:bg-[var(--muted)] [&>pre]:p-3 [&>pre]:rounded-xl [&>pre]:overflow-x-auto [&>pre]:mb-4 [&_code]:bg-[var(--muted)] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-md [&_code]:text-sm [&_code]:font-mono">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {description || "*No hay descripción en esta tarea.*"}
                    </ReactMarkdown>
                 </div>
               )}
            </div>
          </div>

          {/* Attachments */}
          <div className="space-y-4">
             <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="text-[15px] font-bold flex items-center gap-2 text-[var(--foreground)]">
                  <Paperclip size={18} className="text-[var(--muted-foreground)]" /> Adjuntos 
                  <span className="bg-[var(--muted)] text-[var(--muted-foreground)] text-xs px-2 py-0.5 rounded-full">{attachments.length}</span>
                </h3>
                <input type="file" accept="image/*" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
                <button 
                  className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 bg-[var(--muted)] border border-[var(--border)] rounded-xl text-sm font-semibold hover:border-primary/40 hover:text-primary transition disabled:opacity-50"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                >
                  <ImageIcon size={16} /> {uploading ? 'Subiendo imagen...' : 'Añadir imagen'}
                </button>
             </div>
             
             {attachments.length > 0 && (
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                 {attachments.map((att, i) => (
                    <div key={i} className="group relative border border-[var(--border)] rounded-2xl overflow-hidden aspect-[4/3] bg-[var(--muted)] hover:shadow-md hover:border-primary/30 transition-all duration-300">
                      <img src={att.url} alt={att.original_filename} className="w-full h-full object-cover" />
                      
                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center">
                         <a 
                            href={getDownloadUrl(att)} 
                            download 
                            className="p-3 bg-white/10 hover:bg-white/20 hover:scale-110 rounded-full text-white backdrop-blur-md transition-all duration-200 border border-white/10 shadow-lg"
                            title="Descargar imagen"
                          >
                           <Download size={20} />
                         </a>
                      </div>
                      
                      {/* Name Label */}
                      <div className="absolute bottom-0 inset-x-0 p-2 text-xs font-medium text-white/90 truncate drop-shadow-md z-10 px-3 bg-gradient-to-t from-black/60 to-transparent pt-6">
                        {att.original_filename} ({att.format})
                      </div>
                    </div>
                  ))}
               </div>
             )}
          </div>
          
        </div>

        {/* Footer */}
        <div className="border-t border-[var(--border)] p-4 sm:px-6 bg-[var(--sidebar-bg)] flex items-center justify-end gap-3 rounded-b-2xl">
           <button onClick={onClose} className="px-5 py-2.5 rounded-xl text-sm font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--border)] transition">
             Cancelar
           </button>
           <button 
              onClick={handleSave} 
              disabled={!name.trim()}
              className="px-6 py-2.5 rounded-xl text-sm font-bold bg-primary text-primary-foreground hover:bg-primary-light transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
             Guadar Tarea
           </button>
        </div>

      </div>
    </div>
  );
}
