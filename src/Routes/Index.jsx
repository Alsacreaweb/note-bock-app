import { useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import { Reorder, useDragControls } from "framer-motion";

// Une note de la liste : seule la poignée (≡) la déplace, pour pouvoir faire défiler la page au doigt
function Note({ note, onDelete }) {
    const dragControls = useDragControls();

    return (
        <Reorder.Item
            value={note}
            id={note.id}
            dragListener={false}
            dragControls={dragControls}
            className="flex flex-wrap justify-between items-center gap-2 p-2 bg-slate-100 rounded-xl"
        >
            <p className="min-w-0 break-words">{note.title}</p>
            <div className="flex gap-2 ml-auto">
                <Link className="bg-slate-300 text-slate-700 px-4 py-2 rounded-lg" to={`edit/${note.id}`}>Modifier</Link>
                <button className="bg-slate-300 text-slate-700 px-4 py-2 rounded-lg" onClick={() => onDelete(note)}>Supprimer</button>
                <span className="px-3 py-2 cursor-grab touch-none select-none" title="Déplacer la note" onPointerDown={(e) => dragControls.start(e)}>≡</span>
            </div>
        </Reorder.Item>
    );
}

export default function Index() {

    // Charger directement depuis localStorage lors de l'initialisation
    const [notes, setNotes] = useState(() => {
        const storedNotes = JSON.parse(localStorage.getItem("notes")) || [];
        return storedNotes;
    });

    // Sauvegarder les notes dans le localStorage après chaque mise à jour des notes
    const updateNotes = (newNotes) => {
        setNotes(newNotes);
        localStorage.setItem("notes", JSON.stringify(newNotes));
    };

    const handleAddNote = () => {
        Swal.fire({
            title: 'Quelle est votre note\u00a0?',
            input: 'text',
            inputPlaceholder: 'Titre de votre note ?',
            showCancelButton: true,
            cancelButtonText: 'Annuler',
            confirmButtonText: 'Créer',
            inputValidator: (title) => !title && 'Le titre est requis'
        }).then((result) => {
            if (result.isConfirmed) {
                const newId = notes.length > 0 ? Math.max(...notes.map(note => note.id)) + 1 : 1;
                const newNotes = [...notes, { 'id': newId, 'title': result.value, 'content': '' }];
                updateNotes(newNotes);
            }
        });
    };

    const handleDeleteNote = (id) => {
        const newNotes = notes.filter(note => note.id !== id);
        updateNotes(newNotes);
    };

    const confirmDeleteNote = (note) => {
        Swal.fire({
            title: 'Veuillez confirmer',
            text: `Êtes-vous sûr de vouloir supprimer la note ${note.title}\u00a0?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Oui, supprimer !',
            cancelButtonText: 'Non, annuler'
        }).then((result) => {
            if (result.isConfirmed) {
                handleDeleteNote(note.id);
            }
        });
    };

    const handleReorder = (newOrder) => {
        updateNotes(newOrder);  // Mettre à jour l'ordre des notes
    };

    return (
        <div className="bg-slate-100 min-h-screen flex flex-col items-center p-2">
            <div className="bg-slate-200 py-8 px-4 rounded-lg shadow-lg lg:min-w-[500px] md:min-w-screen max-w-full flex flex-col gap-8">
                <div className="flex flex-row justify-between items-center gap-2">
                    <h1 className="text-3xl font-bold text-slate-700">Vos notes</h1>
                    <button className="bg-slate-300 text-slate-700 px-4 py-2 rounded-lg" onClick={handleAddNote}>Ajouter une note</button>
                </div>
                <Reorder.Group axis="y" values={notes} onReorder={handleReorder} className="space-y-4">
                    {notes.map((note) => (
                        <Note key={note.id} note={note} onDelete={confirmDeleteNote} />
                    ))}
                </Reorder.Group>
            </div>
        </div>
    );
}
