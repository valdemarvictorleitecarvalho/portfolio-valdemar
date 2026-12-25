import type { Vault } from '../../model/page';
import { AccessVault } from '../access-vault';
import { CoveredName } from '../covered-name';
import { Crowd } from '../crowd';
import { DecisionToy } from '../decision-toys';
import { TableSearch } from '../table-search';
import type { Story } from './story';

/** Told with a cover: what cannot be read is under it, until the access arrives. */
export function vaultStory(vault: Vault): Story {
  return {
    className: 'work-vault',
    name: (part, heading) => <CoveredName id={`${part}-title`}>{heading}</CoveredName>,
    problem: <TableSearch vault={vault} />,
    how: <AccessVault vault={vault} />,
    toy: (at) => <DecisionToy vault={vault} at={at} />,
    afterResult: <Crowd vault={vault} />,
  };
}
