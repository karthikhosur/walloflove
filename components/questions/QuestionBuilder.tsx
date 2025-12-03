"use client";

import { useState, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  GripVertical,
  Trash2,
  Edit,
  Plus,
  X,
  Check,
} from "lucide-react";

interface Question {
  id: string;
  question: string;
  type: string;
  options?: any;
  required: boolean;
  enabled: boolean;
  placeholder?: string;
  order: number;
}

interface QuestionBuilderProps {
  spaceId?: string;
  initialQuestions?: Question[];
  onChange?: (questions: Question[]) => void;
}

const QUESTION_TYPES = [
  { value: "TEXT", label: "Short Text" },
  { value: "TEXTAREA", label: "Long Text" },
  { value: "EMAIL", label: "Email" },
  { value: "URL", label: "URL" },
  { value: "PHONE", label: "Phone" },
  { value: "NUMBER", label: "Number" },
  { value: "DATE", label: "Date" },
  { value: "RATING", label: "Star Rating" },
  { value: "MULTIPLE_CHOICE", label: "Multiple Choice" },
  { value: "CHECKBOX", label: "Checkbox" },
];

const DEFAULT_QUESTIONS = [
  {
    question: "How did you hear about us?",
    type: "MULTIPLE_CHOICE",
    options: ["Google Search", "Social Media", "Friend Referral", "Advertisement", "Other"],
    placeholder: "Select an option",
    required: false,
  },
  {
    question: "What problem were you trying to solve?",
    type: "TEXTAREA",
    placeholder: "Describe the challenge you faced...",
    required: false,
  },
  {
    question: "What results did you achieve?",
    type: "TEXTAREA",
    placeholder: "Share the outcomes and improvements...",
    required: false,
  },
  {
    question: "Would you recommend us to a friend?",
    type: "MULTIPLE_CHOICE",
    options: ["Definitely", "Probably", "Not Sure", "Probably Not", "Definitely Not"],
    placeholder: "Select one",
    required: false,
  },
  {
    question: "What feature do you love the most?",
    type: "TEXT",
    placeholder: "Your favorite feature...",
    required: false,
  },
  {
    question: "What could we improve?",
    type: "TEXTAREA",
    placeholder: "Your suggestions for improvement...",
    required: false,
  },
];

function SortableQuestionItem({
  question,
  onEdit,
  onDelete,
  onToggleRequired,
  onToggleEnabled,
}: {
  question: Question;
  onEdit: (question: Question) => void;
  onDelete: (id: string) => void;
  onToggleRequired: (id: string, required: boolean) => void;
  onToggleEnabled: (id: string, enabled: boolean) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: question.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white border rounded-lg p-4 mb-2 ${!question.enabled ? 'opacity-60' : ''}`}
    >
      <div className="flex items-start gap-3">
        <button
          className="mt-1 cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-5 w-5" />
        </button>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <p className="font-medium">{question.question}</p>
            <Badge variant="outline" className="text-xs">
              {QUESTION_TYPES.find((t) => t.value === question.type)?.label}
            </Badge>
            {question.required && (
              <Badge variant="secondary" className="text-xs">
                Required
              </Badge>
            )}
            {!question.enabled && (
              <Badge variant="outline" className="text-xs text-muted-foreground">
                Disabled
              </Badge>
            )}
          </div>
          {question.placeholder && (
            <p className="text-sm text-muted-foreground">
              Placeholder: {question.placeholder}
            </p>
          )}
          {question.type === "MULTIPLE_CHOICE" && question.options && (
            <div className="mt-2 text-sm text-muted-foreground">
              Options: {question.options.join(", ")}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 mr-2">
            <Switch
              checked={question.enabled}
              onCheckedChange={(checked) => onToggleEnabled(question.id, checked)}
            />
            <span className="text-xs text-muted-foreground">
              {question.enabled ? "Enabled" : "Disabled"}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(question)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(question.id)}
          >
            <Trash2 className="h-4 w-4 text-red-500" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function QuestionBuilder({
  spaceId,
  initialQuestions = [],
  onChange,
}: QuestionBuilderProps) {
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const [isAddingQuestion, setIsAddingQuestion] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [formData, setFormData] = useState({
    question: "",
    type: "TEXT",
    placeholder: "",
    required: false,
    options: "",
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    if (onChange) {
      onChange(questions);
    }
  }, [questions, onChange]);

  // Fetch questions from API if spaceId is provided
  useEffect(() => {
    if (spaceId) {
      fetchQuestions();
    }
  }, [spaceId]);

  const fetchQuestions = async () => {
    if (!spaceId) return;

    try {
      // Fetch all questions (including disabled) for admin management
      const response = await fetch(`/api/spaces/${spaceId}/questions?includeAll=true`);
      if (response.ok) {
        const data = await response.json();

        // If no questions exist, initialize with default questions (disabled by default)
        if (data.length === 0) {
          await initializeDefaultQuestions();
        } else {
          setQuestions(data);
        }
      }
    } catch (error) {
      console.error("Error fetching questions:", error);
    }
  };

  const initializeDefaultQuestions = async () => {
    if (!spaceId) return;

    const defaultQuestionsToCreate = DEFAULT_QUESTIONS.map((q, index) => ({
      ...q,
      enabled: false, // Disabled by default
      order: index,
    }));

    try {
      // Create all default questions
      const createdQuestions = await Promise.all(
        defaultQuestionsToCreate.map(async (q) => {
          const response = await fetch(`/api/spaces/${spaceId}/questions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(q),
          });
          return response.ok ? await response.json() : null;
        })
      );

      const validQuestions = createdQuestions.filter((q) => q !== null);
      setQuestions(validQuestions);
    } catch (error) {
      console.error("Error initializing default questions:", error);
    }
  };

  const handleToggleEnabled = async (id: string, enabled: boolean) => {
    if (spaceId) {
      try {
        const question = questions.find((q) => q.id === id);
        if (!question) return;

        const response = await fetch(`/api/spaces/${spaceId}/questions/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...question, enabled }),
        });

        if (response.ok) {
          const updated = await response.json();
          setQuestions(questions.map((q) => (q.id === id ? updated : q)));
        }
      } catch (error) {
        console.error("Error toggling question:", error);
      }
    } else {
      setQuestions(questions.map((q) => (q.id === id ? { ...q, enabled } : q)));
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = questions.findIndex((q) => q.id === active.id);
      const newIndex = questions.findIndex((q) => q.id === over.id);

      const reorderedQuestions = arrayMove(questions, oldIndex, newIndex).map(
        (q, index) => ({
          ...q,
          order: index,
        })
      );

      setQuestions(reorderedQuestions);

      // If we have a spaceId, update the order in the database
      if (spaceId) {
        try {
          await fetch(`/api/spaces/${spaceId}/questions/reorder`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              questions: reorderedQuestions.map((q) => ({
                id: q.id,
                order: q.order,
              })),
            }),
          });
        } catch (error) {
          console.error("Error reordering questions:", error);
        }
      }
    }
  };

  const handleAddQuestion = async () => {
    if (!formData.question.trim()) return;

    const newQuestion: Question = {
      id: `temp-${Date.now()}`,
      question: formData.question,
      type: formData.type,
      placeholder: formData.placeholder || undefined,
      required: formData.required,
      enabled: true,
      order: questions.length,
      options:
        formData.type === "MULTIPLE_CHOICE" && formData.options
          ? formData.options.split(",").map((o) => o.trim())
          : undefined,
    };

    if (spaceId) {
      try {
        const response = await fetch(`/api/spaces/${spaceId}/questions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newQuestion),
        });

        if (response.ok) {
          const createdQuestion = await response.json();
          setQuestions([...questions, createdQuestion]);
        }
      } catch (error) {
        console.error("Error creating question:", error);
      }
    } else {
      setQuestions([...questions, newQuestion]);
    }

    // Reset form
    setFormData({
      question: "",
      type: "TEXT",
      placeholder: "",
      required: false,
      options: "",
    });
    setIsAddingQuestion(false);
  };

  const handleEditQuestion = async () => {
    if (!editingQuestion || !formData.question.trim()) return;

    const updatedQuestion = {
      ...editingQuestion,
      question: formData.question,
      type: formData.type,
      placeholder: formData.placeholder || undefined,
      required: formData.required,
      options:
        formData.type === "MULTIPLE_CHOICE" && formData.options
          ? formData.options.split(",").map((o) => o.trim())
          : undefined,
    };

    if (spaceId) {
      try {
        const response = await fetch(
          `/api/spaces/${spaceId}/questions/${editingQuestion.id}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updatedQuestion),
          }
        );

        if (response.ok) {
          const updated = await response.json();
          setQuestions(
            questions.map((q) => (q.id === editingQuestion.id ? updated : q))
          );
        }
      } catch (error) {
        console.error("Error updating question:", error);
      }
    } else {
      setQuestions(
        questions.map((q) => (q.id === editingQuestion.id ? updatedQuestion : q))
      );
    }

    // Reset form
    setFormData({
      question: "",
      type: "TEXT",
      placeholder: "",
      required: false,
      options: "",
    });
    setEditingQuestion(null);
  };

  const handleDeleteQuestion = async (id: string) => {
    if (spaceId) {
      try {
        const response = await fetch(`/api/spaces/${spaceId}/questions/${id}`, {
          method: "DELETE",
        });

        if (response.ok) {
          setQuestions(questions.filter((q) => q.id !== id));
        }
      } catch (error) {
        console.error("Error deleting question:", error);
      }
    } else {
      setQuestions(questions.filter((q) => q.id !== id));
    }
  };

  const startEditing = (question: Question) => {
    setEditingQuestion(question);
    setFormData({
      question: question.question,
      type: question.type,
      placeholder: question.placeholder || "",
      required: question.required,
      options:
        question.type === "MULTIPLE_CHOICE" && question.options
          ? question.options.join(", ")
          : "",
    });
    setIsAddingQuestion(false);
  };

  const cancelEditing = () => {
    setEditingQuestion(null);
    setIsAddingQuestion(false);
    setFormData({
      question: "",
      type: "TEXT",
      placeholder: "",
      required: false,
      options: "",
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Form Questions</h3>
          <p className="text-sm text-muted-foreground">
            Manage default and custom questions for your testimonial form. Use the toggle to enable/disable questions.
          </p>
        </div>
        {!isAddingQuestion && !editingQuestion && (
          <Button onClick={() => setIsAddingQuestion(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Custom Question
          </Button>
        )}
      </div>

      {/* Add/Edit Question Form */}
      {(isAddingQuestion || editingQuestion) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {editingQuestion ? "Edit Question" : "Add New Question"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="question">Question Text *</Label>
              <Input
                id="question"
                value={formData.question}
                onChange={(e) =>
                  setFormData({ ...formData, question: e.target.value })
                }
                placeholder="What did you like most about our product?"
              />
            </div>

            <div>
              <Label htmlFor="type">Question Type</Label>
              <Select
                value={formData.type}
                onValueChange={(value) =>
                  setFormData({ ...formData, type: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {QUESTION_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {formData.type === "MULTIPLE_CHOICE" && (
              <div>
                <Label htmlFor="options">Options (comma-separated)</Label>
                <Input
                  id="options"
                  value={formData.options}
                  onChange={(e) =>
                    setFormData({ ...formData, options: e.target.value })
                  }
                  placeholder="Option 1, Option 2, Option 3"
                />
              </div>
            )}

            <div>
              <Label htmlFor="placeholder">Placeholder (optional)</Label>
              <Input
                id="placeholder"
                value={formData.placeholder}
                onChange={(e) =>
                  setFormData({ ...formData, placeholder: e.target.value })
                }
                placeholder="Enter your answer..."
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="required"
                checked={formData.required}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, required: checked })
                }
              />
              <Label htmlFor="required">Required field</Label>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={editingQuestion ? handleEditQuestion : handleAddQuestion}
                className="flex-1"
              >
                <Check className="h-4 w-4 mr-2" />
                {editingQuestion ? "Save Changes" : "Add Question"}
              </Button>
              <Button variant="outline" onClick={cancelEditing}>
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Questions List */}
      {questions.length > 0 && (
        <div>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={questions.map((q) => q.id)}
              strategy={verticalListSortingStrategy}
            >
              {questions.map((question) => (
                <SortableQuestionItem
                  key={question.id}
                  question={question}
                  onEdit={startEditing}
                  onDelete={handleDeleteQuestion}
                  onToggleRequired={(id, required) => {
                    const updated = questions.map((q) =>
                      q.id === id ? { ...q, required } : q
                    );
                    setQuestions(updated);
                  }}
                  onToggleEnabled={handleToggleEnabled}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      )}

      {questions.length === 0 && !isAddingQuestion && !editingQuestion && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              No custom questions added yet. Add your first question to get started.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
