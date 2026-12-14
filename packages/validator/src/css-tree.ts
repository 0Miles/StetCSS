import type * as CSSTree from 'css-tree'
// @ts-expect-error -- css-tree ships no types for its single-file build; it takes the `css-tree` entry's below.
import * as bundle from 'css-tree/dist/csstree.esm'

/**
 * css-tree's single-file build: the release, API and syntax data of the `css-tree` entry in one
 * module instead of about 125, so a build loads it about 25 ms sooner (#320). Import css-tree
 * values from here, never from `css-tree`, or a process loads both copies.
 */
const cssTree = bundle as typeof CSSTree

export const { clone, generate, lexer, List, parse, property, walk } = cssTree
