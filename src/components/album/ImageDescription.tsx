'use client';

import { useState, useEffect } from 'react';
import { Input, Typography } from 'antd';
import { EditOutlined, CheckOutlined } from '@ant-design/icons';

const { Text } = Typography;

interface ImageDescriptionProps {
  description: string;
  onSave: (description: string) => void;
}

export function ImageDescription({ description, onSave }: ImageDescriptionProps) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(description);

  useEffect(() => {
    setValue(description);
  }, [description]);

  const handleSave = () => {
    onSave(value);
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="flex items-center gap-2">
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onPressEnter={handleSave}
          autoFocus
          className="flex-1"
          style={{
            backgroundColor: 'var(--color-secondary)',
            borderColor: 'var(--color-accent)',
            color: 'var(--color-accent)',
          }}
        />
        <CheckOutlined 
          className="cursor-pointer !transition-all !duration-200 hover:!scale-110" 
          style={{ color: '#22c55e' }} 
          onClick={handleSave} 
        />
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-2 cursor-pointer hover:opacity-80 !transition-all !duration-200"
      onClick={() => setEditing(true)}
    >
      <Text 
        className="text-base"
        style={{ color: 'var(--color-accent)' }}
      >
        {description || '点击添加描述...'}
      </Text>
      <EditOutlined 
        className="opacity-50 !transition-all !duration-200 hover:!opacity-80" 
        style={{ color: 'var(--color-accent)' }} 
      />
    </div>
  );
}
