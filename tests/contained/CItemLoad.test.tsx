
import { ComKey, Item, UUID } from "@fjell/types";
import { ikToLKA, isComKey, isValidComKey } from "@fjell/core";
import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';

import { CItemLoad } from '../../src/contained/CItemLoad';
import { ContextType as CItemContextType } from '../../src/contained/CItem';
import { ContextType as AItemContextType } from '../../src/AItem';
import { ContextType as CItemAdapterContextType } from '../../src/contained/CItemAdapter';

// Mock the logger
vi.mock('../../src/logger', () => ({
  default: {
    get: () => ({
      trace: vi.fn(),
      debug: vi.fn(),
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    }),
  },
}));

// Mock the hooks
vi.mock('../../src/contained/CItemAdapter', () => ({
  useCItemAdapter: vi.fn(),
}));

vi.mock('../../src/AItem', () => ({
  useAItem: vi.fn(),
}));

// Mock core functions
vi.mock('@fjell/core', async () => {
  const actual = await vi.importActual('@fjell/core');
  return {
    ...actual,
    isComKey: vi.fn(),
    isValidComKey: vi.fn(),
    ikToLKA: vi.fn(),
    abbrevIK: vi.fn((key) => `abbreviated-${key?.pk || 'null'}`),
  };
});

type TestItem = Item<'test', 'container'>;
type ParentItem = Item<'container'>;

type TestItemContextType = CItemContextType<TestItem, 'test', 'container'>;
type ParentItemContextType = AItemContextType<ParentItem, 'container'>;
type TestItemAdapterContextType = CItemAdapterContextType<TestItem, 'test', 'container'>;

describe('CItemLoad', () => {
  const itemKey: ComKey<'test', 'container'> = {
    pk: '1-1-1-1-1' as UUID,
    kt: 'test',
    loc: [{ lk: '2-2-2-2-2' as UUID, kt: 'container' }]
  };

  const testItem: TestItem = {
    key: itemKey,
    events: {
      created: { at: new Date() },
      updated: { at: new Date() },
      deleted: { at: null },
    },
  };

  const parentItem: ParentItem = {
    key: { pk: '2-2-2-2-2' as UUID, kt: 'container', loc: [] },
    events: {
      created: { at: new Date() },
      updated: { at: new Date() },
      deleted: { at: null },
    },
  };

  const mockRetrieve = vi.fn<TestItemAdapterContextType['retrieve']>();
  const mockRemove = vi.fn<TestItemAdapterContextType['remove']>();
  const mockUpdate = vi.fn<TestItemAdapterContextType['update']>();
  const mockAction = vi.fn<TestItemAdapterContextType['action']>();
  const mockFacet = vi.fn<TestItemAdapterContextType['facet']>();
  const mockSet = vi.fn<TestItemAdapterContextType['set']>();
  const mockAddActions = vi.fn<NonNullable<TestItemAdapterContextType['addActions']>>();
  const mockAddFacets = vi.fn<NonNullable<TestItemAdapterContextType['addFacets']>>();

  let TestContext: React.Context<TestItemContextType | undefined>;
  let ParentContext: React.Context<ParentItemContextType | undefined>;
  let AdapterContext: React.Context<TestItemAdapterContextType | undefined>;

  let activeParent: ParentItem | null;

  beforeEach(async () => {
    activeParent = parentItem;
    vi.resetAllMocks();

    // Reset mocked functions
    vi.mocked(isComKey).mockImplementation((key) => key && typeof key === 'object' && 'pk' in key && 'kt' in key);
    vi.mocked(isValidComKey).mockImplementation((key) => {
      if (!key || typeof key !== 'object' || !('pk' in key) || !('kt' in key) || !('loc' in key)) {
        return false;
      }
      // Check that pk and kt are valid (not null, undefined, empty string, or 'null')
      if (!key.pk || key.pk === '' || key.pk === 'null' || !key.kt || key.kt === '' || key.kt === 'null') {
        return false;
      }
      // Check that loc is an array and each location key is valid
      if (!Array.isArray(key.loc)) {
        return false;
      }
      return key.loc.every((locKey: any) =>
        locKey &&
        typeof locKey === 'object' &&
        'lk' in locKey &&
        'kt' in locKey &&
        locKey.lk &&
        locKey.lk !== '' &&
        locKey.lk !== 'null' &&
        locKey.kt &&
        locKey.kt !== '' &&
        locKey.kt !== 'null'
      );
    });
    vi.mocked(ikToLKA).mockImplementation((key) => (key && 'loc' in key) ? key.loc || [] as any : [] as any);

    // Setup adapter methods
    mockRetrieve.mockResolvedValue(testItem);
    mockRemove.mockResolvedValue(undefined);
    mockUpdate.mockResolvedValue(testItem);
    mockAction.mockResolvedValue([testItem, []]);
    mockFacet.mockResolvedValue({ data: 'facet-result' });
    mockSet.mockResolvedValue(testItem);
    mockAddActions.mockReturnValue({ customAction: vi.fn() });
    mockAddFacets.mockReturnValue({ customFacet: vi.fn() });

    // Setup contexts
    TestContext = React.createContext<TestItemContextType | undefined>(undefined);
    ParentContext = React.createContext<ParentItemContextType | undefined>(undefined);
    AdapterContext = React.createContext<TestItemAdapterContextType | undefined>(undefined);

    // Setup the mocked hooks
    const { useCItemAdapter } = await import('../../src/contained/CItemAdapter');
    vi.mocked(useCItemAdapter<TestItem, 'test', 'container'>).mockReturnValue({
      cache: null,
      cacheVersion: 0,
      pkTypes: ['test'],
      name: 'test',
      all: vi.fn().mockResolvedValue([testItem]),
      one: vi.fn().mockResolvedValue(testItem),
      create: vi.fn().mockResolvedValue(testItem),
      get: vi.fn().mockResolvedValue(testItem),
      retrieve: mockRetrieve,
      remove: mockRemove,
      update: mockUpdate,
      action: mockAction,
      facet: mockFacet,
      set: mockSet,
      allAction: vi.fn().mockResolvedValue([testItem]),
      allFacet: vi.fn().mockResolvedValue({ data: 'facet-result' }),
      find: vi.fn().mockResolvedValue([testItem]),
      findOne: vi.fn().mockResolvedValue(testItem),
      addActions: mockAddActions,
      addFacets: mockAddFacets,
      addAllActions: vi.fn().mockReturnValue({}),
      addAllFacets: vi.fn().mockReturnValue({}),
    });

    const { useAItem } = await import('../../src/AItem');
    vi.mocked(useAItem).mockReturnValue({
      name: 'parent',
      key: parentItem.key,
      get locations(): [] | null { return activeParent ? [] : null; },
      pkTypes: ['container'],
      parentItem: null,
      get item() { return activeParent; },
      isLoading: false,
      isUpdating: false,
      isRemoving: false,
      actions: {},
      remove: vi.fn().mockResolvedValue(undefined),
      update: vi.fn().mockResolvedValue(parentItem),
      set: vi.fn().mockResolvedValue(parentItem),
      action: vi.fn().mockResolvedValue(parentItem),
    });
  });

  describe('Error Handling', () => {
    it('should throw error when both ik and item are provided', () => {
      const TestComponent = () => (
        <CItemLoad
          name="TestItem"
          adapter={AdapterContext}
          children={<div>Test Child</div>}
          context={TestContext}
          contextName="TestItemContext"
          ik={itemKey}
          item={testItem}
          parent={ParentContext}
          parentContextName="ParentContext"
        />
      );

      expect(() => render(<TestComponent />)).toThrow(
        "TestItem: Cannot provide both 'ik' and 'item' parameters. Please provide only one."
      );
    });

    it('should throw error when invalid ComKey is provided', () => {
      vi.mocked(isComKey).mockReturnValue(false);

      const TestComponent = () => (
        <CItemLoad
          name="TestItem"
          adapter={AdapterContext}
          children={<div>Test Child</div>}
          context={TestContext}
          contextName="TestItemContext"
          ik={itemKey}
          parent={ParentContext}
          parentContextName="ParentContext"
        />
      );

      expect(() => render(<TestComponent />)).toThrow('TestItem: Key is not a ComKey');
    });
  });

  describe('Provided Item Behavior', () => {
    it('should use provided item directly and skip cache retrieval', () => {
      const TestComponent = () => (
        <CItemLoad
          name="TestItem"
          adapter={AdapterContext}
          children={<div data-testid="test-child">Test Child</div>}
          context={TestContext}
          contextName="TestItemContext"
          item={testItem}
          parent={ParentContext}
          parentContextName="ParentContext"
        />
      );

      render(<TestComponent />);

      expect(screen.getByTestId('test-child')).toBeInTheDocument();
      expect(mockRetrieve).not.toHaveBeenCalled();
    });

    it('should handle null provided item', () => {
      const TestComponent = () => (
        <CItemLoad
          name="TestItem"
          adapter={AdapterContext}
          children={<div data-testid="test-child">Test Child</div>}
          context={TestContext}
          contextName="TestItemContext"
          item={null}
          parent={ParentContext}
          parentContextName="ParentContext"
        />
      );

      render(<TestComponent />);

      expect(screen.getByTestId('test-child')).toBeInTheDocument();
    });
  });

  describe('Item Key Behavior', () => {
    it('should retrieve item from cache when valid key is provided', async () => {
      const TestComponent = () => (
        <CItemLoad
          name="TestItem"
          adapter={AdapterContext}
          children={<div data-testid="test-child">Test Child</div>}
          context={TestContext}
          contextName="TestItemContext"
          ik={itemKey}
          parent={ParentContext}
          parentContextName="ParentContext"
        />
      );

      render(<TestComponent />);

      await waitFor(() => {
        expect(mockRetrieve).toHaveBeenCalledWith(itemKey);
      });
      expect(screen.getByTestId('test-child')).toBeInTheDocument();
    });

    it('should handle null item key', () => {
      const TestComponent = () => (
        <CItemLoad
          name="TestItem"
          adapter={AdapterContext}
          children={<div data-testid="test-child">Test Child</div>}
          context={TestContext}
          contextName="TestItemContext"
          ik={null}
          parent={ParentContext}
          parentContextName="ParentContext"
        />
      );

      render(<TestComponent />);

      expect(screen.getByTestId('test-child')).toBeInTheDocument();
      expect(mockRetrieve).not.toHaveBeenCalled();
    });

    it('should handle undefined item key', () => {
      const TestComponent = () => (
        <CItemLoad
          name="TestItem"
          adapter={AdapterContext}
          children={<div data-testid="test-child">Test Child</div>}
          context={TestContext}
          contextName="TestItemContext"
          parent={ParentContext}
          parentContextName="ParentContext"
        />
      );

      render(<TestComponent />);

      expect(screen.getByTestId('test-child')).toBeInTheDocument();
      expect(mockRetrieve).not.toHaveBeenCalled();
    });
  });

  describe('CRUD Operations', () => {
    let contextValue: TestItemContextType;

    beforeEach(async () => {
      const TestComponent = () => {
        return (
          <CItemLoad
            name="TestItem"
            adapter={AdapterContext}
            children={
              <TestContext.Consumer>
                {(value) => {
                  contextValue = value as TestItemContextType;
                  return <div data-testid="test-child">Test Child</div>;
                }}
              </TestContext.Consumer>
            }
            context={TestContext}
            contextName="TestItemContext"
            ik={itemKey}
            parent={ParentContext}
            parentContextName="ParentContext"
          />
        );
      };

      render(<TestComponent />);
      await waitFor(() => expect(contextValue).toBeDefined());
    });

    it('should handle remove operation', async () => {
      await act(async () => {
        await contextValue.remove();
      });

      expect(mockRemove).toHaveBeenCalledWith(itemKey);
    });

    it('should throw error on remove without valid key', async () => {
      // Create a component without a key
      let contextValueNoKey: TestItemContextType | undefined;

      const TestComponent = () => (
        <CItemLoad
          name="TestItem"
          adapter={AdapterContext}
          children={
            <TestContext.Consumer>
              {(value) => {
                contextValueNoKey = value as TestItemContextType;
                return <div>Test Child</div>;
              }}
            </TestContext.Consumer>
          }
          context={TestContext}
          contextName="TestItemContext"
          parent={ParentContext}
          parentContextName="ParentContext"
        />
      );

      render(<TestComponent />);
      await waitFor(() => expect(contextValueNoKey).toBeDefined());

      if (contextValueNoKey) {
        await expect(contextValueNoKey.remove()).rejects.toThrow(
          'TestItem: No item key provided for remove'
        );
      }
    });

    it('should handle update operation', async () => {
      const updateData = { name: 'updated' };

      await act(async () => {
        const result = await contextValue.update(updateData);
        expect(result).toBe(testItem);
      });

      expect(mockUpdate).toHaveBeenCalledWith(itemKey, updateData);
    });

    it('should throw error on update without item data', async () => {
      await expect(contextValue.update(undefined as any)).rejects.toThrow(
        'TestItem: No item provided for update'
      );
    });

    it('should handle set operation', async () => {
      await act(async () => {
        const result = await contextValue.set(testItem);
        expect(result).toBe(testItem);
      });

      expect(mockSet).toHaveBeenCalledWith(itemKey, testItem);
    });

    it('should throw error on set without item', async () => {
      await expect(contextValue.set(null as any)).rejects.toThrow(
        'TestItem: No item provided to set'
      );
    });

    it('should handle action operation', async () => {
      const actionName = 'testAction';
      const body = { param: 'value' };

      await act(async () => {
        const [result, affected] = await contextValue.action(actionName, body);
        expect(result).toBe(testItem);
        expect(affected).toEqual([]);
      });

      expect(mockAction).toHaveBeenCalledWith(itemKey, actionName, body);
    });

    it('should handle facet operation', async () => {
      const facetName = 'testFacet';
      const params = { param1: 'value1' };

      await act(async () => {
        const result = await contextValue.facet(facetName, params);
        expect(result).toEqual({ data: 'facet-result' });
      });

      expect(mockFacet).toHaveBeenCalledWith(itemKey, facetName, params);
    });
  });

  describe('Loading States', () => {
    it('should set isLoading to false when provided item is used', async () => {
      let contextValue: TestItemContextType | undefined;

      const TestComponent = () => (
        <CItemLoad
          name="TestItem"
          adapter={AdapterContext}
          children={
            <TestContext.Consumer>
              {(value) => {
                contextValue = value as TestItemContextType;
                return <div>Test Child</div>;
              }}
            </TestContext.Consumer>
          }
          context={TestContext}
          contextName="TestItemContext"
          item={testItem}
          parent={ParentContext}
          parentContextName="ParentContext"
        />
      );

      render(<TestComponent />);

      await waitFor(() => expect(contextValue).toBeDefined());

      if (contextValue) {
        expect(contextValue.isLoading).toBe(false);
        expect(contextValue.isUpdating).toBe(false);
        expect(contextValue.isRemoving).toBe(false);
      }
    });

    it('should call remove method and complete successfully', async () => {
      let contextValue: TestItemContextType | undefined;

      const TestComponent = () => (
        <CItemLoad
          name="TestItem"
          adapter={AdapterContext}
          children={
            <TestContext.Consumer>
              {(value) => {
                contextValue = value as TestItemContextType;
                return <div>Test Child</div>;
              }}
            </TestContext.Consumer>
          }
          context={TestContext}
          contextName="TestItemContext"
          ik={itemKey}
          parent={ParentContext}
          parentContextName="ParentContext"
        />
      );

      render(<TestComponent />);
      await waitFor(() => expect(contextValue).toBeDefined());

      if (contextValue) {
        // Initially not removing
        expect(contextValue.isRemoving).toBe(false);

        const current = contextValue;
        await act(async () => {
          await current.remove();
        });

        // Verify the mock was called
        expect(mockRemove).toHaveBeenCalledWith(itemKey);

        // After operation completes, should not be removing
        expect(contextValue.isRemoving).toBe(false);
      }
    });
  });

  describe('Changing the selected contained item', () => {
    const otherKey: typeof itemKey = { ...itemKey, pk: 'other' };
    const other = { ...testItem, key: otherKey };

    function pendingRead() {
      let resolve!: (item: TestItem) => void;
      let reject!: (error: Error) => void;
      const promise = new Promise<TestItem>((ok, fail) => { resolve = ok; reject = fail; });
      mockRetrieve.mockReturnValueOnce(promise);
      return { resolve, reject };
    }

    function selector(provided?: TestItem) {
      const frames: TestItemContextType[] = [];
      const view = (ik: typeof itemKey | null) => (
        <CItemLoad name="TestItem" adapter={AdapterContext} context={TestContext}
          contextName="TestItemContext" parent={ParentContext} parentContextName="ParentContext"
          {...(provided ? { item: provided } : { ik })}>
          <TestContext.Consumer>{value => {
            if (value) frames.push(value);
            return null;
          }}</TestContext.Consumer>
        </CItemLoad>
      );
      const { rerender, unmount } = render(view(itemKey));
      return {
        current: () => frames[frames.length - 1],
        select: (ik: typeof itemKey | null) => {
          const start = frames.length;
          rerender(view(ik));
          return frames.slice(start);
        },
        unmount,
      };
    }

    it('never renders the previous item while a new key is loading', async () => {
      const selected = selector();
      await waitFor(() => expect(selected.current().item).toBe(testItem));
      const next = pendingRead();
      const frames = selected.select(otherKey);
      expect(frames.length).toBeGreaterThan(0);
      for (const frame of frames) {
        expect(frame.key).toEqual(otherKey);
        expect(frame.item).toBeNull();
        expect(frame.locations).toBeNull();
        expect(frame.isLoading).toBe(true);
      }
      await act(async () => next.resolve(other));
      expect(selected.current().item).toBe(other);
      expect(selected.current().isLoading).toBe(false);
    });

    it('ignores a prior completion even after selecting the original key again', async () => {
      const first = pendingRead();
      const second = pendingRead();
      const current = pendingRead();
      const selected = selector();
      selected.select(otherKey);
      selected.select(itemKey);
      const fresh = { ...testItem };
      await act(async () => current.resolve(fresh));
      await act(async () => second.resolve(other));
      await act(async () => first.resolve(testItem));
      expect(selected.current().item).toBe(fresh);
      expect(selected.current().key).toEqual(itemKey);
      expect(mockRetrieve).toHaveBeenCalledTimes(3);
    });

    it('ignores failures for a superseded key and after unmount', async () => {
      const first = pendingRead();
      const next = pendingRead();
      const selected = selector();
      selected.select(otherKey);
      await act(async () => first.reject(new Error('old selection')));
      expect(selected.current().isLoading).toBe(true);
      selected.unmount();
      await act(async () => next.reject(new Error('after unmount')));
    });

    function expectNoSelection(frame: TestItemContextType) {
      expect(frame.key).toBeUndefined();
      expect(frame.item).toBeNull();
      expect(frame.locations).toBeNull();
      expect(frame.isLoading).toBe(false);
    }

    it('does not retrieve a retained key until the parent is available', async () => {
      activeParent = null;
      const selected = selector();
      expect(mockRetrieve).not.toHaveBeenCalled();
      expectNoSelection(selected.current());
      activeParent = parentItem;
      selected.select(itemKey);
      await waitFor(() => expect(selected.current().item).toBe(testItem));
      expect(mockRetrieve).toHaveBeenCalledTimes(1);
    });

    it('hides a supplied child as soon as the parent is cleared', () => {
      const selected = selector(testItem);
      expect(selected.current().item).toBe(testItem);
      activeParent = null;
      selected.select(itemKey).forEach(expectNoSelection);
      expectNoSelection(selected.current());
      expect(mockRetrieve).not.toHaveBeenCalled();
    });

    it('ignores an in-flight result when only the parent is cleared', async () => {
      const first = pendingRead();
      const selected = selector();
      expect(selected.current().isLoading).toBe(true);
      activeParent = null;
      selected.select(itemKey).forEach(expectNoSelection);
      await act(async () => first.resolve(testItem));
      expectNoSelection(selected.current());
      expect(mockRetrieve).toHaveBeenCalledTimes(1);
    });

    it('does not retrieve a key belonging to a different parent', async () => {
      const first = pendingRead();
      const selected = selector();
      selected.select({ ...itemKey, loc: [{ kt: 'container', lk: 'different' }] });
      await act(async () => first.resolve(testItem));
      expect(mockRetrieve).toHaveBeenCalledTimes(1);
      expect(selected.current().item).toBeNull();
      expect(selected.current().isLoading).toBe(false);
    });

    it('accepts a missing item as a completed load', async () => {
      mockRetrieve.mockResolvedValueOnce(null);
      const selected = selector();
      await waitFor(() => expect(selected.current().isLoading).toBe(false));
      expect(selected.current().item).toBeNull();
      expect(selected.current().locations).toBeNull();
    });

    it('propagates an active read failure to the error boundary', async () => {
      const request = pendingRead();
      selector();
      await expect(act(async () => request.reject(new Error('current read failed'))))
        .rejects.toThrow('current read failed');
    });

    it('rejects a response for a different key', async () => {
      const request = pendingRead();
      selector();
      await expect(act(async () => request.resolve(other)))
        .rejects.toThrow('Retrieved item does not match the requested key');
    });

    it('does not repopulate a cleared selection', async () => {
      const read = pendingRead();
      const selected = selector();
      selected.select(null);
      await act(async () => read.resolve(testItem));
      expect(selected.current().item).toBeNull();
      expect(selected.current().isLoading).toBe(false);
    });
  });

  describe('Context Value Creation', () => {
    it('should create proper context value with all required properties', async () => {
      let contextValue: TestItemContextType | undefined;

      const TestComponent = () => (
        <CItemLoad
          name="TestItem"
          adapter={AdapterContext}
          children={
            <TestContext.Consumer>
              {(value) => {
                contextValue = value as TestItemContextType;
                return <div>Test Child</div>;
              }}
            </TestContext.Consumer>
          }
          context={TestContext}
          contextName="TestItemContext"
          ik={itemKey}
          parent={ParentContext}
          parentContextName="ParentContext"
        />
      );

      render(<TestComponent />);
      await waitFor(() => expect(contextValue?.item).toBe(testItem));

      if (contextValue) {
        expect(contextValue.name).toBe('TestItem');
        expect(contextValue.key).toBe(itemKey);
        expect(contextValue.item).toBe(testItem);
        expect(contextValue.parentItem).toBe(parentItem);
        expect(contextValue.pkTypes).toEqual(['test']);
        expect(typeof contextValue.remove).toBe('function');
        expect(typeof contextValue.update).toBe('function');
        expect(typeof contextValue.action).toBe('function');
        expect(typeof contextValue.facet).toBe('function');
        expect(typeof contextValue.set).toBe('function');
        expect(contextValue.actions).toBeDefined();
        expect(contextValue.facets).toBeDefined();
      }
    });

    it('should create locations including full hierarchy for composite items', async () => {
      const mockParentLocations = [{ lk: '2-2-2-2-2' as UUID, kt: 'container' }] as any;

      // Mock parent with locations
      const { useAItem } = await import('../../src/AItem');
      vi.mocked(useAItem).mockReturnValue({
        name: 'parent',
        key: parentItem.key,
        locations: mockParentLocations,
        pkTypes: ['container'],
        parentItem: null,
        item: parentItem,
        isLoading: false,
        isUpdating: false,
        isRemoving: false,
        actions: {},
        remove: vi.fn().mockResolvedValue(undefined),
        update: vi.fn().mockResolvedValue(parentItem),
        set: vi.fn().mockResolvedValue(parentItem),
        action: vi.fn().mockResolvedValue(parentItem),
      });

      let contextValue: TestItemContextType | undefined;

      const TestComponent = () => (
        <CItemLoad
          name="TestItem"
          adapter={AdapterContext}
          children={
            <TestContext.Consumer>
              {(value) => {
                contextValue = value as TestItemContextType;
                return <div>Test Child</div>;
              }}
            </TestContext.Consumer>
          }
          context={TestContext}
          contextName="TestItemContext"
          ik={itemKey}
          parent={ParentContext}
          parentContextName="ParentContext"
        />
      );

      render(<TestComponent />);
      await waitFor(() => expect(contextValue).toBeDefined());

      if (contextValue) {
        // Should combine parent locations with the current item's location
        // Location arrays must be ordered: immediate parent FIRST, root LAST
        const expectedLocations = [
          { lk: '1-1-1-1-1' as UUID, kt: 'test' },       // current item (immediate parent for children)
          { lk: '2-2-2-2-2' as UUID, kt: 'container' }  // parent location (ancestor/root)
        ];
        expect(contextValue.locations).toEqual(expectedLocations);
      }
    });

    it('should fallback to item key locations when no parent locations available', async () => {
      const mockLocations = [{ lk: '2-2-2-2-2' as UUID, kt: 'container' }] as any;
      vi.mocked(ikToLKA).mockReturnValue(mockLocations);

      // Mock parent without locations (null)
      const { useAItem } = await import('../../src/AItem');
      vi.mocked(useAItem).mockReturnValue({
        name: 'parent',
        key: parentItem.key,
        locations: null,
        pkTypes: ['container'],
        parentItem: null,
        item: parentItem,
        isLoading: false,
        isUpdating: false,
        isRemoving: false,
        actions: {},
        remove: vi.fn().mockResolvedValue(undefined),
        update: vi.fn().mockResolvedValue(parentItem),
        set: vi.fn().mockResolvedValue(parentItem),
        action: vi.fn().mockResolvedValue(parentItem),
      });

      let contextValue: TestItemContextType | undefined;

      const TestComponent = () => (
        <CItemLoad
          name="TestItem"
          adapter={AdapterContext}
          children={
            <TestContext.Consumer>
              {(value) => {
                contextValue = value as TestItemContextType;
                return <div>Test Child</div>;
              }}
            </TestContext.Consumer>
          }
          context={TestContext}
          contextName="TestItemContext"
          ik={itemKey}
          parent={ParentContext}
          parentContextName="ParentContext"
        />
      );

      render(<TestComponent />);
      await waitFor(() => expect(contextValue).toBeDefined());

      if (contextValue) {
        // Should fallback to ikToLKA when parent locations are null
        expect(contextValue.locations).toBe(mockLocations);
        expect(ikToLKA).toHaveBeenCalledWith(itemKey);
      }
    });
  });

  describe('Edge Cases', () => {
    it('should handle invalid ComKey for operations', async () => {
      vi.mocked(isValidComKey).mockReturnValue(false);

      let contextValue: TestItemContextType | undefined;

      const TestComponent = () => (
        <CItemLoad
          name="TestItem"
          adapter={AdapterContext}
          children={
            <TestContext.Consumer>
              {(value) => {
                contextValue = value as TestItemContextType;
                return <div>Test Child</div>;
              }}
            </TestContext.Consumer>
          }
          context={TestContext}
          contextName="TestItemContext"
          ik={itemKey}
          parent={ParentContext}
          parentContextName="ParentContext"
        />
      );

      render(<TestComponent />);
      await waitFor(() => expect(contextValue).toBeDefined());

      if (contextValue) {
        await expect(contextValue.remove()).rejects.toThrow(
          'TestItem: Invalid item key provided for remove'
        );
        await expect(contextValue.update({ name: 'test' })).rejects.toThrow(
          'TestItem: Invalid item key provided for update'
        );
        await expect(contextValue.action('testAction')).rejects.toThrow(
          'TestItem: Invalid item key provided for action \'testAction\''
        );
        await expect(contextValue.facet('testFacet')).rejects.toThrow(
          'TestItem: Invalid item key provided for facet \'testFacet\''
        );
      }
    });

    it('should handle set operation with invalid item key', async () => {
      const invalidItem = { ...testItem, key: { ...itemKey, pk: 'invalid' as UUID } };
      vi.mocked(isValidComKey).mockImplementation((key) => key?.pk !== 'invalid');

      let contextValue: TestItemContextType | undefined;

      const TestComponent = () => (
        <CItemLoad
          name="TestItem"
          adapter={AdapterContext}
          children={
            <TestContext.Consumer>
              {(value) => {
                contextValue = value as TestItemContextType;
                return <div>Test Child</div>;
              }}
            </TestContext.Consumer>
          }
          context={TestContext}
          contextName="TestItemContext"
          ik={itemKey}
          parent={ParentContext}
          parentContextName="ParentContext"
        />
      );

      render(<TestComponent />);
      await waitFor(() => expect(contextValue).toBeDefined());

      if (contextValue) {
        await expect(contextValue.set(invalidItem)).rejects.toThrow(
          'TestItem: Invalid or missing key in item provided to set'
        );
      }
    });

    it('should return null item when no valid key is provided', async () => {
      vi.mocked(isValidComKey).mockReturnValue(false);

      let contextValue: TestItemContextType | undefined;

      const TestComponent = () => (
        <CItemLoad
          name="TestItem"
          adapter={AdapterContext}
          children={
            <TestContext.Consumer>
              {(value) => {
                contextValue = value as TestItemContextType;
                return <div>Test Child</div>;
              }}
            </TestContext.Consumer>
          }
          context={TestContext}
          contextName="TestItemContext"
          ik={itemKey}
          parent={ParentContext}
          parentContextName="ParentContext"
        />
      );

      render(<TestComponent />);
      await waitFor(() => expect(contextValue).toBeDefined());

      if (contextValue) {
        expect(contextValue.item).toBeNull();
        expect(contextValue.locations).toBeNull();
      }
    });
  });
});
