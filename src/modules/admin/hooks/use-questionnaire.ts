/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from 'react';
import { adminApi } from '@/api/admin';
import type {
    QuestionnaireQuestion,
    CreateQuestionnaireQuestionRequest,
    UpdateQuestionnaireQuestionRequest,
    QuestionnaireTemplate,
    CreateQuestionnaireTemplateRequest,
    UpdateQuestionnaireTemplateRequest
} from '@/api/admin';

export function useQuestionnaireQuestions() {
    const [questions, setQuestions] = useState<QuestionnaireQuestion[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchQuestions = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await adminApi.getQuestionnaireQuestions();

            if (response.success) {
                setQuestions(response.data.data);
            } else {
                throw new Error(response.message || 'Failed to fetch questions');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            console.error('Error fetching questions:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchQuestions();
    }, [fetchQuestions]);

    const refetch = () => {
        fetchQuestions();
    };

    return {
        questions,
        loading,
        error,
        refetch,
    };
}

export function useQuestionnaireActions() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const performAction = async (action: () => Promise<any>) => {
        setLoading(true);
        setError(null);

        try {
            const result = await action();
            return result;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            console.error('Error performing questionnaire action:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const createQuestion = (data: CreateQuestionnaireQuestionRequest) =>
        performAction(() => adminApi.createQuestionnaireQuestion(data));

    const updateQuestion = (questionId: string, data: UpdateQuestionnaireQuestionRequest) =>
        performAction(() => adminApi.updateQuestionnaireQuestion(questionId, data));

    const deleteQuestion = (questionId: string) =>
        performAction(() => adminApi.deleteQuestionnaireQuestion(questionId));

    return {
        loading,
        error,
        createQuestion,
        updateQuestion,
        deleteQuestion,
    };
}

export function useQuestionnaireTemplates() {
    const [templates, setTemplates] = useState<QuestionnaireTemplate[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchTemplates = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await adminApi.getQuestionnaireTemplates();

            if (response.success) {
                setTemplates(response.data.data);
            } else {
                throw new Error(response.message || 'Failed to fetch templates');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            console.error('Error fetching templates:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTemplates();
    }, [fetchTemplates]);

    const refetch = () => {
        fetchTemplates();
    };

    return {
        templates,
        loading,
        error,
        refetch,
    };
}

export function useQuestionnaireTemplateActions() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const performAction = async (action: () => Promise<any>) => {
        setLoading(true);
        setError(null);

        try {
            const result = await action();
            return result;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            console.error('Error performing template action:', err);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const createTemplate = (data: CreateQuestionnaireTemplateRequest) =>
        performAction(() => adminApi.createQuestionnaireTemplate(data));

    const updateTemplate = (templateId: string, data: UpdateQuestionnaireTemplateRequest) =>
        performAction(() => adminApi.updateQuestionnaireTemplate(templateId, data));

    const deleteTemplate = (templateId: string) =>
        performAction(() => adminApi.deleteQuestionnaireTemplate(templateId));

    return {
        loading,
        error,
        createTemplate,
        updateTemplate,
        deleteTemplate,
    };
}
