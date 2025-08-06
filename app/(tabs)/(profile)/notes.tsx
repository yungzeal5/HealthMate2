import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  Alert,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { account, databases, ID } from '@/utils/appwrite'; 
import { Query } from 'react-native-appwrite';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Try } from 'expo-router/build/views/Try';

type Note = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  $createdAt?: string;
};

const NoteScreen = () => {
  const [userId, setUserId] = useState('');
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [currentNoteId, setCurrentNoteId] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch notes from Appwrite
  const fetchNotes = async () => {
    try {
      setIsLoading(true);
      const response = await databases.listDocuments(
        '68348e74000db74d25ed', 
        '6882619900298b2a76d8',
        [Query.orderDesc('$createdAt')]
      );
      const formattedNotes = response.documents.map(doc => ({
        id: doc.$id,
        title: doc.title,
        content: doc.content,
        createdAt: doc.$createdAt,
      }))
      setNotes(formattedNotes);
    } catch (error) {
      console.error('Error fetching notes:', error);
      Alert.alert('Error', 'Failed to fetch notes');
    } finally {
      setIsLoading(false);
    }
  };
  useEffect(() => {
    const getCurrentUser = async ( ) =>{
      try {
      const user = await account.get();
      setUserId(user.$id);
      } catch (error) {
        console.error('Error getting user:', error);
        
      }
    };
    getCurrentUser();
  }, []);

  useEffect(() => {
    fetchNotes();
  }, []);

  // Save or update note
  const saveNote = async () => {
    if (!title.trim() || !content.trim()) {
      Alert.alert('Validation', 'Title and content are required');
      return;
    }

    try {
      if (isEditing) {
        // Update existing note
        await databases.updateDocument(
          '68348e74000db74d25ed',
          '6882619900298b2a76d8',
          currentNoteId,
          { title, content }
        );
      } else {
        // Create new note
        await databases.createDocument(
          '68348e74000db74d25ed',
          '6882619900298b2a76d8',
          ID.unique(),
          { title, content }
        );
      }

      // Reset form and fetch updated notes
      resetForm();
      await fetchNotes();
      setIsModalVisible(false);
    } catch (error) {
      console.error('Error saving note:', error);
      Alert.alert('Error', 'Failed to save note');
    }
  };

  // Edit note
  const editNote = (note: Note) => {
    setTitle(note.title);
    setContent(note.content);
    setCurrentNoteId(note.id);
    setIsEditing(true);
    setIsModalVisible(true);
  };

  // Delete note
  const deleteNote = async (noteId: string) => {
    Alert.alert(
      'Delete Note',
      'Are you sure you want to delete this note?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              await databases.deleteDocument(
                '68348e74000db74d25ed',
                '6882619900298b2a76d8',
                noteId
              );
              await fetchNotes();
            } catch (error) {
              console.error('Error deleting note:', error);
              Alert.alert('Error', 'Failed to delete note');
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  // Reset form
  const resetForm = () => {
    setTitle('');
    setContent('');
    setIsEditing(false);
    setCurrentNoteId('');
  };

  // Render note item
  const renderNoteItem = ({ item }: { item: Note }) => (
    <TouchableOpacity 
      style={styles.noteItem} 
      onPress={() => editNote(item)}
    >
      <View style={styles.noteContent}>
        <Text style={styles.noteTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.noteText} numberOfLines={2}>{item.content}</Text>
        <Text style={styles.noteDate}>
          {new Date(item.createdAt).toLocaleDateString('en-US',{
            year:'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </Text>
      </View>
      <TouchableOpacity 
        onPress={() => deleteNote(item.id)}
        style={styles.deleteButton}
      >
        <Ionicons name="trash-outline" size={20} color="#ff3b30" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (

    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Notes</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => {
            resetForm();
            setIsModalVisible(true);
          }}
        >
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {/* Notes List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <Text>Loading notes...</Text>
        </View>
      ) : notes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="document-text-outline" size={50} color="#cccccc" />
          <Text style={styles.emptyText}>No notes yet</Text>
          <Text style={styles.emptySubText}>Tap the + button to create one</Text>
        </View>
      ) : (
        <FlatList
          data={notes}
          renderItem={renderNoteItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
        />
      )}

      {/* Note Editor Modal */}
      
      <Modal
        visible={isModalVisible}
        animationType="slide"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {isEditing ? 'Edit Note' : 'New Note'}
            </Text>
            <View style={styles.modalFooter}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setIsModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={saveNote}
            >
              <Text style={styles.saveButtonText}>
                {isEditing ? 'Update' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>
          </View>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1 }}
          >
            <ScrollView contentContainerStyle={styles.modalContent} keyboardShouldPersistTaps="handled">
              <TextInput
                style={styles.inputTitle}
                placeholder="Note title"
                value={title}
           onChangeText={setTitle}
           maxLength={100}
         />
         <TextInput
           style={styles.inputContent}
           placeholder="Type here.."
           value={content}
           onChangeText={setContent}
           multiline
           textAlignVertical="top"
         />
       </ScrollView>
         </KeyboardAvoidingView>
          

       
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#00bfa6',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 10,
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
    marginTop: 5,
  },
  listContainer: {
    padding: 16,
  },
  noteItem: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  noteContent: {
    flex: 1,
  },
  noteTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  noteText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  noteDate: {
    fontSize: 12,
    color: '#999',
  },
  deleteButton: {
    padding: 8,
    marginLeft: 8,
  },
  modalContainer: {
    flex: 1,
    marginTop: 40,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1b1a1a',
  },
  modalContent: {
    padding: 16,
    flexGrow: 1,
  },
  inputTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  inputContent: {
    fontSize: 16,
    color: '#333',
    flex: 1,
    minHeight: 200,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
    borderTopColor: '#eee',
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  cancelButtonText: {
    color: '#333',
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#00bfa6',
    borderRadius: 4,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default NoteScreen;