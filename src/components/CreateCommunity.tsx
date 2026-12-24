import { useState } from 'react';
import { useCreateCommunity } from '@/hooks/useCommunities';
import { useIsAdmin } from '@/hooks/useAdmin';
import { Dialog,DialogContent,DialogHeader,DialogTitle,DialogTrigger,DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
export function CreateCommunity(){const {data:admin}=useIsAdmin();const create=useCreateCommunity();const [open,setOpen]=useState(false);if(!admin)return null;return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button className="rounded-full">Criar comunidade</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Nova comunidade</DialogTitle><DialogDescription>Crie um espaço independente para os achadinhos.</DialogDescription></DialogHeader><form className="space-y-4" onSubmit={async e=>{e.preventDefault();const form=new FormData(e.currentTarget);const file=form.get('photo') as File;try{await create.mutateAsync({name:String(form.get('name')),description:String(form.get('description')),file:file?.size?file:undefined});toast.success('Comunidade criada');setOpen(false);}catch(err){toast.error(err instanceof Error?err.message:'Não foi possível criar');}}}><div><Label htmlFor="community-name">Nome da comunidade</Label><Input id="community-name" name="name" required minLength={3} maxLength={80}/></div><div><Label htmlFor="community-description">Descrição</Label><Textarea id="community-description" name="description" maxLength={500} required/></div><div><Label htmlFor="community-photo">Foto (opcional)</Label><Input id="community-photo" name="photo" type="file" accept="image/*"/></div><Button className="w-full" type="submit" disabled={create.isPending}>{create.isPending?'Criando...':'Criar comunidade agora'}</Button></form></DialogContent></Dialog>;}
