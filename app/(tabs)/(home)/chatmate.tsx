import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Symptom = {
  possibleIllnesses: string[];
  commonTreatments: string[];
  redFlags: string[];
};

type Symptoms = {
  [key: string]: Symptom;
};

type ChatMessage = {
  _id: number;
  text: string;
  createdAt: Date;
  user: {
    _id: number;
    name?: string;
    avatar?: string;
  };
};

const medicalKnowledge: {
  symptoms: { [key: string]: Symptom };
  generalCare: string[];
  greetings: string[];
  fallback: string[];
} = {
  symptoms: {
    headache: {
      possibleIllnesses: ["Tension Headache", "Migraine", "Sinusitis"],
      commonTreatments: [
        "Pain relievers (e.g., ibuprofen)",
        "Rest",
        "Hydration",
      ],
      redFlags: [
        "Sudden severe headache",
        "Headache with fever and stiff neck",
        "Headache after head injury",
      ],
    },
    fever: {
      possibleIllnesses: ["Common Cold", "Flu", "Infection"],
      commonTreatments: [
        "Rest",
        "Fluids",
        "Fever reducers (e.g., paracetamol)",
      ],
      redFlags: [
        "High fever (>103°F / 39.4°C)",
        "Fever in infants",
        "Fever with rash or difficulty breathing",
      ],
    },
    cough: {
      possibleIllnesses: ["Common Cold", "Bronchitis", "Allergies", "Asthma"],
      commonTreatments: ["Cough drops", "Honey", "Humidifier", "Stay hydrated"],
      redFlags: [
        "Coughing up blood",
        "Shortness of breath",
        "Cough lasting more than 3 weeks",
      ],
    },
    "sore throat": {
      possibleIllnesses: [
        "Common Cold",
        "Streptococcal Pharyngitis",
        "Tonsillitis",
      ],
      commonTreatments: [
        "Warm salt water gargle",
        "Throat lozenges",
        "Plenty of fluids",
      ],
      redFlags: [
        "Difficulty breathing or swallowing",
        "Swollen glands in neck",
        "Rash",
      ],
    },
    fatigue: {
      possibleIllnesses: [
        "Lack of Sleep",
        "Stress",
        "Anemia",
        "Thyroid Issues",
      ],
      commonTreatments: [
        "Prioritize sleep",
        "Manage stress",
        "Balanced diet",
        "Exercise",
      ],
      redFlags: [
        "Persistent, unexplained fatigue",
        "Fatigue with weight changes",
        "Fatigue affecting daily life",
      ],
    },
    "stomach ache": {
      possibleIllnesses: ["Indigestion", "Food Poisoning", "Gastritis", "IBS"],
      commonTreatments: ["Bland diet", "Ginger tea", "Antacids"],
      redFlags: [
        "Severe, sudden pain",
        "Pain with fever and vomiting",
        "Blood in stool",
      ],
    },
    rash: {
      possibleIllnesses: [
        "Allergy",
        "Eczema",
        "Infection (e.g., chickenpox)",
        "Heat Rash",
      ],
      commonTreatments: [
        "Moisturize skin",
        "Antihistamines (for allergies)",
        "Cool compress",
      ],
      redFlags: [
        "Sudden widespread rash",
        "Rash with fever or difficulty breathing",
        "Blistering rash",
      ],
    },
  },
  generalCare: [
    "It sounds like you're going through a lot. Remember, I'm here to listen and help in any way I can within my capabilities.",
    "Your well-being is important. Take a deep breath, and let's figure this out together.",
    "I'm sending you warm thoughts. Remember to be kind to yourself.",
    "It's brave of you to seek help. I appreciate you sharing your feelings with me.",
    "Even small steps towards self-care can make a big difference. What's one thing you can do for yourself today?",
  ],
  greetings: [
    "Hello there! How are you feeling today?",
    "Hi! I'm your health companion. How can I assist you?",
    "Welcome! I'm here to help you navigate your health journey. What's on your mind?",
    "Hey! I'm here to lend an ear and offer support. How are things?",
  ],
  fallback: [
    "I'm not quite sure how to respond to that. Could you please rephrase or tell me more about your symptoms?",
    "My apologies, I'm still learning. Could you tell me more about what you're experiencing?",
    "Hmm, I need a little more clarity. Could you be more specific about your health concern?",
    "I'm here to help with health-related questions. For anything else, you might want to consult a human.",
  ],
};
const fetchOllamaResponse = async (prompt: string): Promise<string> => {
  try {
    const response = await fetch("http://172.20.10.7:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gemma3",
        prompt: `As a doctor, give 3 bullet points for: "${prompt}". Format: 
        • **Cause:** ... 
        • **Remedy:** ... 
        • **Warning:** ...`,
        stream: false,
        options: {
          num_ctx: 512,
          temperature: 0.7,
        },
      }),
    });

    const data = await response.json();
    return data.response.trim();
  } catch (error) {
    console.error("Ollama error:", error);
    return "I'm having trouble connecting to my AI. Please try again.";
  }
};
const BOT_USER = {
  _id: 2,
  name: "Health Companion",
  avatar: "https://cdn-icons-png.flaticon.com/512/3682/3682054.png",
};

const App = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [inputText, setInputText] = useState("");
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    const initialMessage: ChatMessage = {
      _id: 1,
      text: medicalKnowledge.greetings[
        Math.floor(Math.random() * medicalKnowledge.greetings.length)
      ],
      createdAt: new Date(),
      user: BOT_USER,
    };
    setMessages([initialMessage]);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
    return () => clearTimeout(timer);
  }, [messages, isTyping]);

  const onSend = useCallback(async () => {
    if (!inputText.trim()) return;

    // Add user message
    const userMessage: ChatMessage = {
      _id: Date.now(),
      text: inputText.trim(),
      createdAt: new Date(),
      user: { _id: 1 },
    };
    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsTyping(true);

    // Get Ollama response
    try {
      const botResponse = await fetchOllamaResponse(inputText);
      const botMessage: ChatMessage = {
        _id: Date.now() + 1,
        text: botResponse,
        createdAt: new Date(),
        user: BOT_USER,
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  }, [inputText]);

  const renderMarkdown = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g).map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <Text key={index} style={styles.boldText}>
            {part.slice(2, -2)}
          </Text>
        );
      }

      return part
        .split("\n")
        .map((line, lineIndex) => (
          <Text key={`${index}-${lineIndex}`}>{line}</Text>
        ));
    });
    return parts;
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
      <LinearGradient
        colors={["#A8E6CF", "#DCECC0"]}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </Pressable>
        <Text style={styles.headerTitle}>Chat with Mate</Text>
      </View>

      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={styles.messagesContainer}
        keyboardShouldPersistTaps="handled"
      >
        {messages.map((message) => (
          <View
            key={message._id}
            style={[
              styles.messageBubbleContainer,
              message.user._id === 1 ? styles.userMessage : styles.botMessage,
            ]}
          >
            <View
              style={[
                styles.messageBubble,
                message.user._id === 1 ? styles.userBubble : styles.botBubble,
              ]}
            >
              {renderMarkdown(message.text)}
              <Text style={styles.timestamp}>
                {message.createdAt.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Text>
            </View>
          </View>
        ))}
        {isTyping && (
          <View style={[styles.messageBubbleContainer, styles.botMessage]}>
            <View style={[styles.messageBubble, styles.botBubble]}>
              <View style={styles.typingDotsContainer}>
                <View style={styles.dot} />
                <View style={[styles.dot, styles.dot2]} />
                <View style={[styles.dot, styles.dot3]} />
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? insets.bottom : 0}
        style={styles.inputToolbarWrapper}
      >
        <View style={styles.inputToolbar}>
          <TextInput
            style={styles.textInput}
            placeholder="Type your symptoms or questions..."
            placeholderTextColor="#9CA3AF"
            value={inputText}
            onChangeText={setInputText}
            autoCorrect={false}
            multiline
            onSubmitEditing={onSend}
          />
          <Pressable onPress={onSend} style={styles.sendButton}>
            <Ionicons name="send" size={24} color="#00bfa6" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "transparent",
    zIndex: 1,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginLeft: 16,
    color: "#333",
  },
  messagesContainer: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    flexGrow: 1,
    justifyContent: "flex-end",
  },
  messageBubbleContainer: {
    maxWidth: "80%",
    marginVertical: 4,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  userMessage: {
    alignSelf: "flex-end",
  },
  botMessage: {
    alignSelf: "flex-start",
  },
  messageBubble: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  historySidebar: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    width: "70%",
    backgroundColor: "white",
    zIndex: 10,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.1,
  },
  userBubble: {
    backgroundColor: "#00bfa6",
    borderBottomRightRadius: 2,
  },
  botBubble: {
    backgroundColor: "#f0f0f0",
    borderBottomLeftRadius: 2,
  },
  timestamp: {
    fontSize: 10,
    color: "rgba(255,255,255,0.7)",
    alignSelf: "flex-end",
    marginTop: 4,
  },
  botTimestamp: {
    color: "rgba(0,0,0,0.4)",
  },
  boldText: {
    fontWeight: "bold",
  },
  typingDotsContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#9CA3AF",
    marginHorizontal: 2,
  },
  dot2: { animationDelay: "0.2s" },
  dot3: { animationDelay: "0.4s" },
  inputToolbarWrapper: {
    paddingBottom: 100,
    width: "100%",
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: "white",
    borderTopWidth: 1,
    borderTopColor: "#e2e2e2",
  },
  inputToolbar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 25,
    paddingHorizontal: 15,
    height: 50,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: "#1F2937",
    paddingVertical: Platform.OS === "ios" ? 10 : 0,
  },
  sendButton: {
    marginLeft: 10,
    padding: 8,
    borderRadius: 20,
    backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f7f9fc",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
});

export default App;
//add the new updates but dont add the ollama integration cos I've not been able to download it yet
