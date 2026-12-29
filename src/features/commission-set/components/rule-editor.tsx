'use client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Rule, RuleKind } from '../api/types';
import { commissionQueries } from '../api/queries';
import { rowId } from '../utils';
import { ruleFields, ruleMutation, ruleLabels } from './rule-config';
import { CommissionEditor } from './commission-editor';
export function RuleEditor({
  kind,
  id,
  setId,
  row,
  onClose
}: {
  kind: RuleKind;
  id: number;
  setId: number;
  row?: Rule;
  onClose: () => void;
}) {
  const query = useQuery({
    ...commissionQueries.tax(id, row ? rowId(row) : 0),
    enabled: kind === 'tax' && !!row
  });
  if (kind === 'tax' && row && (query.isPending || query.isError))
    return (
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tax rule details</DialogTitle>
          </DialogHeader>
          {query.isError ? (
            <>
              <p role='alert' className='text-xs text-destructive'>
                {query.error.message}
              </p>
              <Button variant='outline' onClick={() => void query.refetch()}>
                Retry
              </Button>
            </>
          ) : (
            <p role='status'>Loading current rule...</p>
          )}
        </DialogContent>
      </Dialog>
    );
  const current = kind === 'tax' && row ? query.data?.data : row;
  return (
    <CommissionEditor
      title={(row ? 'Edit ' : 'Add ') + ruleLabels[kind]}
      fields={ruleFields(kind, current)}
      skipUnchanged={!!row}
      onClose={onClose}
      build={(values) => ruleMutation(kind, id, setId, values, current)}
    />
  );
}
