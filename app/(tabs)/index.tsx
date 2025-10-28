import { Image } from 'expo-image';
import React, { useEffect, useState } from 'react';
import { Alert, Button, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { HelloWave } from '@/components/hello-wave';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { supabase } from '@/lib/supabase';
import { SignedIn, SignedOut, useAuth, useUser } from '@clerk/clerk-expo';

type Group = {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
};

type Todo = {
  id: string;
  user_id: string;
  group_id?: string;
  title: string;
  description?: string;
  is_completed: boolean;
  created_at: string;
};

function GroupList({ onGroupChange, selectedGroup, userId }: {
  onGroupChange: (group: Group | null) => void,
  selectedGroup: Group | null,
  userId: string
}) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [newGroup, setNewGroup] = useState('');

  useEffect(() => {
    fetchGroups();
  }, [userId]);

  const fetchGroups = async () => {
    let { data } = await supabase
      .from('groups')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    setGroups(data || []);
  };

  const addGroup = async () => {
    if (!newGroup.trim()) return;
    await supabase.from('groups').insert({
      user_id: userId,
      name: newGroup.trim(),
    });
    setNewGroup('');
    fetchGroups();
  };

  // Robust group delete: delete group's todos first, then the group
 const deleteGroup = (groupId: string) => {
  Alert.alert(
    "Delete Group",
    "Are you sure you want to delete this group and ALL its todos?",
    [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete", style: "destructive", onPress: () => {
          (async () => {
            // Delete all todos in this group
            const { error: todoError } = await supabase.from('todos').delete().match({ group_id: groupId });
            if (todoError) {
              Alert.alert("Error", "Failed to delete todos in group: " + todoError.message);
              return;
            }
            // Delete the group record itself
            const { error: groupError } = await supabase.from('groups').delete().match({ id: groupId });
            if (groupError) {
              Alert.alert("Error", "Failed to delete group: " + groupError.message);
              return;
            }
            if (selectedGroup?.id === groupId) onGroupChange(null);
            fetchGroups();
          })();
        }
      }
    ]
  );
};

  return (
    <View style={{ marginVertical: 8, paddingBottom: 4 }}>
      <Text>Your Task Groups:</Text>
      <FlatList
        data={groups}
        extraData={selectedGroup?.id}
        horizontal
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 8 }}>
            <TouchableOpacity
              style={{
                backgroundColor: selectedGroup && selectedGroup.id === item.id ? '#2099f7' : '#eee',
                padding: 8,
                borderRadius: 8,
                marginRight: 2
              }}
              onPress={() => onGroupChange(item)}
            >
              <Text style={{ color: selectedGroup?.id === item.id ? '#fff' : '#222' }}>
                {item.name}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => deleteGroup(item.id)}
              style={{
                backgroundColor: '#FF5555', borderRadius: 8, padding: 4, marginLeft: 2
              }}
            >
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>X</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={<Text style={{ marginRight: 8 }}>No groups yet.</Text>}
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
        <TextInput
          value={newGroup}
          onChangeText={setNewGroup}
          placeholder="New Group"
          style={{ borderWidth: 1, padding: 4, flex: 1, marginRight: 8 }}
        />
        <Button title="Add" onPress={addGroup} />
      </View>
    </View>
  );
}

function TodoList({ group, userId }: { group: Group | null, userId: string }) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState('');

  useEffect(() => {
    if (userId && group) fetchTodos();
  }, [userId, group]);

  const fetchTodos = async () => {
    if (!userId || !group) return;
    let { data } = await supabase
      .from('todos')
      .select('*')
      .eq('user_id', userId)
      .eq('group_id', group.id)
      .order('is_completed', { ascending: true })
      .order('created_at', { ascending: false });
    setTodos(data || []);
  };

  const addTodo = async () => {
    if (!userId || !newTodo.trim() || !group) return;
    await supabase.from('todos').insert({
      user_id: userId,
      group_id: group.id,
      title: newTodo,
      is_completed: false,
      created_at: new Date().toISOString(),
    });
    setNewTodo('');
    fetchTodos();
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
    <View style={{ marginVertical: 16 }}>
      <Text>{group ? `TODOs in "${group.name}":` : 'Pick a group to view TODOs.'}</Text>
      {group &&
        <>
          <FlatList
            data={todos}
            renderItem={({ item }) => (
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                <Text style={{ flex: 1 }}>{item.title} {item.is_completed ? '[Done]' : ''}</Text>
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
            style={{ borderWidth: 1, marginVertical: 8, padding: 4 }}
          />
          <Button title="Add TODO" onPress={addTodo} />
        </>
      }
    </View>
  );
}

function HomeScreen() {
  const { signOut } = useAuth();
  const { user } = useUser();
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);

  if (!user) return null;
  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={
        <Image
          source={require('@/assets/images/partial-react-logo.png')}
          style={styles.reactLogo}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Welcome!</ThemedText>
        <HelloWave />
      </ThemedView>
      <Button title="Sign Out" onPress={() => signOut()} />
      <GroupList
        userId={user.id}
        selectedGroup={selectedGroup}
        onGroupChange={setSelectedGroup}
      />
      <TodoList
        userId={user.id}
        group={selectedGroup}
      />
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
});

export default function MainTab() {
  return (
    <View style={{ flex: 1 }}>
      <SignedIn>
        <HomeScreen />
      </SignedIn>
      <SignedOut>
        <Button title="Sign In" onPress={() => alert('Trigger sign-in flow here!')} />
      </SignedOut>
    </View>
  );
}
