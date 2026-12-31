import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleProp, TextStyle } from 'react-native';
import { archetypeIcon } from '../data/archetypes';

type Props = {
  /** The identity's label — anything not in the ready-made list gets the custom icon. */
  label: string;
  size: number;
  color: string;
  outline?: boolean;
  style?: StyleProp<TextStyle>;
};

export function ArchetypeIcon({ label, outline, ...rest }: Props) {
  // Queen Savannah's design draws a handshake here, which Ionicons doesn't have.
  if (label === 'Sales Closer') {
    return <MaterialCommunityIcons name={outline ? 'handshake-outline' : 'handshake'} {...rest} />;
  }
  const filled = archetypeIcon(label);
  const outlined = `${filled}-outline`;
  const name = outline && outlined in Ionicons.glyphMap ? (outlined as typeof filled) : filled;
  return <Ionicons name={name} {...rest} />;
}
