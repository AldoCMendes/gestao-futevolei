'use client';

import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Phone, DollarSign, Check, X, Pencil, Trash2, Volleyball, Trophy } from 'lucide-react';
import { useState, useMemo } from 'react';
import { FormaPagamento, Esporte } from '@/lib/types';
import { format } from 'date-fns';

export default function AlunosPage() {
  const { alunos, pagamentos, addAluno, updateAluno, deleteAluno, marcarComoPago } = useStore();
  const [openNovoAluno, setOpenNovoAluno] = useState(false);
  const [openEditarAluno, setOpenEditarAluno] = useState(false);
  const [alunoEditando, setAlunoEditando] = useState<string | null>(null);

  // Form state
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [plano, setPlano] = useState('');
  const [valorMensal, setValorMensal] = useState('');
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>('pix');
  const [esporte, setEsporte] = useState<Esporte>('futevolei');

  const mesAtual = format(new Date(), 'yyyy-MM');

  const resetForm = () => {
    setNome('');
    setTelefone('');
    setPlano('');
    setValorMensal('');
    setFormaPagamento('pix');
    setEsporte('futevolei');
  };

  const handleCriarAluno = () => {
    const novoAluno = {
      id: `aluno-${Date.now()}`,
      nome,
      telefone,
      plano,
      valorMensal: parseFloat(valorMensal) || 0,
      formaPagamento,
      esporte,
      aulasVinculadas: [],
      ativo: true,
      dataCadastro: new Date().toISOString(),
    };
    addAluno(novoAluno);
    setOpenNovoAluno(false);
    resetForm();
  };

  const abrirEdicao = (aluno: any) => {
    setAlunoEditando(aluno.id);
    setNome(aluno.nome);
    setTelefone(aluno.telefone);
    setPlano(aluno.plano);
    setValorMensal(aluno.valorMensal.toString());
    setFormaPagamento(aluno.formaPagamento);
    setEsporte(aluno.esporte);
    setOpenEditarAluno(true);
  };

  const handleEditarAluno = () => {
    if (!alunoEditando) return;
    
    updateAluno(alunoEditando, {
      nome,
      telefone,
      plano,
      valorMensal: parseFloat(valorMensal) || 0,
      formaPagamento,
      esporte,
    });
    
    setOpenEditarAluno(false);
    setAlunoEditando(null);
    resetForm();
  };

  const alunosComStatus = useMemo(() => {
    return alunos.filter(a => a.ativo).map(aluno => {
      const pagamento = pagamentos.find(
        p => p.alunoId === aluno.id && p.mesReferencia === mesAtual
      );
      const pago = pagamento?.status === 'pago';
      return { ...aluno, pago };
    });
  }, [alunos, pagamentos, mesAtual]);

  const handleTogglePagamento = (alunoId: string, pago: boolean) => {
    if (!pago) {
      marcarComoPago(alunoId, mesAtual);
    } else {
      // Desmarcar pagamento
      const pagamento = pagamentos.find(
        p => p.alunoId === alunoId && p.mesReferencia === mesAtual
      );
      if (pagamento) {
        useStore.getState().updatePagamento(pagamento.id, { status: 'pendente' });
      }
    }
  };

  const getEsporteIcon = (esporte: Esporte) => {
    if (esporte === 'futevolei') return <Volleyball className="w-4 h-4 text-yellow-600" />;
    if (esporte === 'beach-tennis') return <Trophy className="w-4 h-4 text-green-600" />;
    return (
      <div className="flex gap-1">
        <Volleyball className="w-3 h-3 text-yellow-600" />
        <Trophy className="w-3 h-3 text-green-600" />
      </div>
    );
  };

  const getEsporteLabel = (esporte: Esporte) => {
    if (esporte === 'futevolei') return 'Futevôlei';
    if (esporte === 'beach-tennis') return 'Beach Tennis';
    return 'Ambos';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Gestão de Alunos
          </h1>
          <p className="text-gray-600">
            Lista de alunos cadastrados e status de pagamento
          </p>
        </div>
        <Dialog open={openNovoAluno} onOpenChange={(open) => {
          setOpenNovoAluno(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700">
              <Plus className="w-4 h-4 mr-2" />
              Novo Aluno
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Cadastrar Novo Aluno</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Nome Completo</Label>
                <Input
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="João Silva"
                />
              </div>
              <div className="space-y-2">
                <Label>Telefone</Label>
                <Input
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                  placeholder="(11) 99999-9999"
                />
              </div>
              <div className="space-y-2">
                <Label>Esporte</Label>
                <Select value={esporte} onValueChange={(v) => setEsporte(v as Esporte)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="futevolei">
                      <div className="flex items-center gap-2">
                        <Volleyball className="w-4 h-4 text-yellow-600" />
                        Futevôlei
                      </div>
                    </SelectItem>
                    <SelectItem value="beach-tennis">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-green-600" />
                        Beach Tennis
                      </div>
                    </SelectItem>
                    <SelectItem value="ambos">
                      <div className="flex items-center gap-2">
                        <Volleyball className="w-3 h-3 text-yellow-600" />
                        <Trophy className="w-3 h-3 text-green-600" />
                        Ambos
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Plano</Label>
                <Input
                  value={plano}
                  onChange={(e) => setPlano(e.target.value)}
                  placeholder="Mensal, Trimestral, etc"
                />
              </div>
              <div className="space-y-2">
                <Label>Valor Mensal (R$)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={valorMensal}
                  onChange={(e) => setValorMensal(e.target.value)}
                  placeholder="150.00"
                />
              </div>
              <div className="space-y-2">
                <Label>Forma de Pagamento</Label>
                <Select value={formaPagamento} onValueChange={(v) => setFormaPagamento(v as FormaPagamento)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pix">PIX</SelectItem>
                    <SelectItem value="dinheiro">Dinheiro</SelectItem>
                    <SelectItem value="cartao">Cartão</SelectItem>
                    <SelectItem value="transferencia">Transferência</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={handleCriarAluno}
                className="w-full bg-gradient-to-r from-teal-500 to-cyan-600"
                disabled={!nome || !telefone || !valorMensal}
              >
                Cadastrar Aluno
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Dialog de Edição */}
      <Dialog open={openEditarAluno} onOpenChange={(open) => {
        setOpenEditarAluno(open);
        if (!open) {
          setAlunoEditando(null);
          resetForm();
        }
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Aluno</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nome Completo</Label>
              <Input
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="João Silva"
              />
            </div>
            <div className="space-y-2">
              <Label>Telefone</Label>
              <Input
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="(11) 99999-9999"
              />
            </div>
            <div className="space-y-2">
              <Label>Esporte</Label>
              <Select value={esporte} onValueChange={(v) => setEsporte(v as Esporte)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="futevolei">
                    <div className="flex items-center gap-2">
                      <Volleyball className="w-4 h-4 text-yellow-600" />
                      Futevôlei
                    </div>
                  </SelectItem>
                  <SelectItem value="beach-tennis">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-green-600" />
                      Beach Tennis
                    </div>
                  </SelectItem>
                  <SelectItem value="ambos">
                    <div className="flex items-center gap-2">
                      <Volleyball className="w-3 h-3 text-yellow-600" />
                      <Trophy className="w-3 h-3 text-green-600" />
                      Ambos
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Plano</Label>
              <Input
                value={plano}
                onChange={(e) => setPlano(e.target.value)}
                placeholder="Mensal, Trimestral, etc"
              />
            </div>
            <div className="space-y-2">
              <Label>Valor Mensal (R$)</Label>
              <Input
                type="number"
                step="0.01"
                value={valorMensal}
                onChange={(e) => setValorMensal(e.target.value)}
                placeholder="150.00"
              />
            </div>
            <div className="space-y-2">
              <Label>Forma de Pagamento</Label>
              <Select value={formaPagamento} onValueChange={(v) => setFormaPagamento(v as FormaPagamento)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pix">PIX</SelectItem>
                  <SelectItem value="dinheiro">Dinheiro</SelectItem>
                  <SelectItem value="cartao">Cartão</SelectItem>
                  <SelectItem value="transferencia">Transferência</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={handleEditarAluno}
              className="w-full bg-gradient-to-r from-teal-500 to-cyan-600"
              disabled={!nome || !telefone || !valorMensal}
            >
              Salvar Alterações
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Lista de Alunos */}
      {alunosComStatus.length === 0 ? (
        <Card className="border-0 shadow-lg">
          <CardContent className="py-12 text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Nenhum aluno cadastrado
            </h3>
            <p className="text-gray-600 mb-6">
              Comece adicionando seu primeiro aluno
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Alunos Cadastrados ({alunosComStatus.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Nome</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Telefone</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Esporte</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Plano</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Valor Mensal</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700">Pagamento</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {alunosComStatus.map((aluno) => (
                    <tr key={aluno.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-4">
                        <div className="font-semibold text-gray-900">{aluno.nome}</div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Phone className="w-4 h-4" />
                          <span className="text-sm">{aluno.telefone}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          {getEsporteIcon(aluno.esporte)}
                          <span className="text-sm text-gray-700">{getEsporteLabel(aluno.esporte)}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-block px-3 py-1 bg-teal-100 text-teal-700 rounded-full text-sm">
                          {aluno.plano}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2 text-gray-900 font-semibold">
                          <DollarSign className="w-4 h-4 text-gray-500" />
                          R$ {aluno.valorMensal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <button
                          onClick={() => handleTogglePagamento(aluno.id, aluno.pago)}
                          className={`inline-flex items-center justify-center w-10 h-10 rounded-full transition-all ${
                            aluno.pago
                              ? 'bg-green-100 text-green-600 hover:bg-green-200'
                              : 'bg-red-100 text-red-600 hover:bg-red-200'
                          }`}
                          title={aluno.pago ? 'Pago' : 'Não pago'}
                        >
                          {aluno.pago ? (
                            <Check className="w-5 h-5" />
                          ) : (
                            <X className="w-5 h-5" />
                          )}
                        </button>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => abrirEdicao(aluno)}
                            className="text-gray-600 hover:text-teal-600"
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteAluno(aluno.id)}
                            className="text-gray-600 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
