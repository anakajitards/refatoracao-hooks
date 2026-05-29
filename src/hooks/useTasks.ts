import { useState, useEffect, useCallback } from 'react';
import { API_URL, MESSAGES } from '../utils/constants';
import type { Task, TaskFormData, UseTasksReturn } from '../types';

export function useTasks(): UseTasksReturn {

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // funçao requisiçoes
  const apiFetch = async <T>(
    url: string,
    options?: RequestInit
  ): Promise<T> => {

    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
      },
      ...options,
    });
    if (!response.ok) {
      throw new Error("Erro na requisição");
    }
    return await response.json();
  };

  // evita repetir codigo
  const handleAction = async (
    action: () => Promise<void>
  ): Promise<boolean> => {

    setSubmitting(true);
    setError(null);

    try {

      await action();
      return true;

    } catch (err) {

      setError(MESSAGES.ERROR_CONNECTION);
      console.error("Erro:", err);

      return false;

    } finally {

      setSubmitting(false);

    }
  };

  // busca tarefas
  const fetchTasks = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {

      const data = await apiFetch<Task[]>(API_URL);
      setTasks(data);

    } catch (err) {
      setError(MESSAGES.ERROR_LOAD);
      console.error("Erro:", err);

    } finally {

      setLoading(false);

    }
  }, []);

  // cria tarefa
  const createTask = useCallback(async (
    taskData: TaskFormData
  ): Promise<boolean> => {

    if (!taskData.title.trim()) {
      setError(MESSAGES.ERROR_EMPTY_TITLE);
      return false;
    }
    return handleAction(async () => {

      const newTask = await apiFetch<Task>(API_URL, {
        method: "POST",
        body: JSON.stringify({
          ...taskData,
          completed: false,
        }),
      });

      setTasks((prev: Task[]) => [...prev, newTask]);

    });
  }, []);

  // atualiza tarefa
  const updateTask = useCallback(async (
    id: number,
    taskData: TaskFormData
  ): Promise<boolean> => {

    if (!taskData.title.trim()) {

      setError(MESSAGES.ERROR_EMPTY_TITLE);
      return false;

    }

    return handleAction(async () => {
      const updatedTask = await apiFetch<Task>(
        `${API_URL}/${id}`,
        {
          method: "PUT",
          body: JSON.stringify(taskData),
        }
      );

      setTasks((prev: Task[]) =>
        prev.map((task: Task) =>
          task.id === id ? updatedTask : task
        )
      );

    });

  }, []);
  // alterna status
  const toggleTask = useCallback(async (
    id: number
  ): Promise<void> => {

    try {

      const updatedTask = await apiFetch<Task>(
        `${API_URL}/${id}/toggle`,
        {
          method: "PATCH",
        }
      );
      setTasks((prev: Task[]) =>
        prev.map((task: Task) =>
          task.id === id ? updatedTask : task
        )
      );
    } catch (err) {

      setError(MESSAGES.ERROR_UPDATE);
      console.error("Erro:", err);

    }
  }, []);

  // deleta tarefa
  const deleteTask = useCallback(async (
    id: number
  ): Promise<void> => {

    try {

      await apiFetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      setTasks((prev: Task[]) =>
        prev.filter((task: Task) => task.id !== id)
      );
    } catch (err) {

      setError(MESSAGES.ERROR_DELETE);
      console.error("Erro:", err);

    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);
  return {
    tasks,
    loading,
    error,
    submitting,
    createTask,
    updateTask,
    toggleTask,
    deleteTask,
    fetchTasks
  };
}