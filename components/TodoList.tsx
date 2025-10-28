import { supabase } from '@/lib/supabase';
import { useUser } from '@clerk/clerk-expo';
import React, { useEffect, useState } from 'react';
import { Button, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';

type Todo = {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  is_completed: boolean;
  created_at: string;
};

export default function TodoList() {
  const { user } = useUser();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState('');

  useEffect(() => {
    if (user) fetchTodos();
  }, [user]);

  const fetchTodos = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .eq('user_id', user.id);
    if (data) setTodos(data as Todo[]);
  };

  const addTodo = async () => {
    if (!user || !newTodo.trim()) return;
    const { error } = await supabase.from('todos').insert({
      user_id: user.id,
      title: newTodo,
      is_completed: false,
      created_at: new Date().toISOString(),
    });
    if (!error) {
      setNewTodo('');
      fetchTodos();
    }
  };

  const completeTodo = async (id: string) => {
    await supabase.from('todos').update({ is_completed: true }).match({ id });
    fetchTodos();
  };

  const deleteTodo = async (id: string) => {
    await supabase.from('todos').delete().match({ id });
    fetchTodos();
  };

  return (
    <View>
      <Text>Your TODOs</Text>
      <FlatList
        data={todos}
        renderItem={({ item }) => (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
            <Text style={{ flex: 1 }}>
              {item.title} {item.is_completed ? '[Done]' : ''}
            </Text>
            {!item.is_completed && (
              <TouchableOpacity onPress={() => completeTodo(item.id)}>
                <Text style={{ color: 'green', marginHorizontal: 8 }}>Complete</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => deleteTodo(item.id)}>
              <Text style={{ color: 'red', marginHorizontal: 8 }}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
        keyExtractor={item => item.id}
        ListEmptyComponent={<Text>No TODOs yet.</Text>}
      />
      <TextInput
        value={newTodo}
        onChangeText={setNewTodo}
        placeholder="New TODO"
        style={{ borderWidth: 1, marginVertical: 8 }}
      />
      <Button title="Add TODO" onPress={addTodo} />
    </View>
  );
}
