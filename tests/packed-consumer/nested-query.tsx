// Compile against the installed declarations as well as the source.
import React from 'react';
import type { Item } from '@fjell/types';
import { CItem, CItemAdapter, CItems, CItemsQuery, PItem, PItemAdapter } from '@fjell/providers';

type Team = Item<'team'> & { name: string };
type Player = Item<'player', 'team'> & { shirt: number };
type Goal = Item<'goal', 'player', 'team'> & { minute: number };
const team = React.createContext<PItem.ContextType<Team, 'team'> | undefined>(undefined);
const player = React.createContext<CItem.ContextType<Player, 'player', 'team'> | undefined>(undefined);
const players = React.createContext<CItems.ContextType<Player, 'player', 'team'> | undefined>(undefined);
const goals = React.createContext<CItems.ContextType<Goal, 'goal', 'player', 'team'> | undefined>(undefined);
const playerAdapter = React.createContext<CItemAdapter.ContextType<Player, 'player', 'team'> | undefined>(undefined);
const goalAdapter = React.createContext<CItemAdapter.ContextType<Goal, 'goal', 'player', 'team'> | undefined>(undefined);

export const roster = <CItemsQuery parent={team} adapter={playerAdapter} context={players}
  name="roster" contextName="players" parentContextName="team" renderEach={p => p.shirt}/>;
export const scores = <CItemsQuery parent={player} adapter={goalAdapter} context={goals}
  name="scores" contextName="goals" parentContextName="player" renderEach={g => g.minute}/>;

export function ErrorView() {
  const { retry, error } = CItems.useCItems(goals, 'goals');
  return error && retry ? <button onClick={retry}>Retry</button> : null;
}

// @ts-expect-error A goal needs a player within a team, not the team alone.
export const wrongParent = <CItemsQuery parent={team} adapter={goalAdapter} context={goals}
  name="wrong" contextName="goals" parentContextName="team"/>;

export async function createTeam(adapter: PItemAdapter.ContextType<Team, 'team'>) {
  const properties: Partial<Team> = { name: 'North' };
  const created: Team = await adapter.create(properties, { key: { kt: 'team', pk: 0 } });
  return created;
}
