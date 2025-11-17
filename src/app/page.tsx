'use client';

import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Users, TrendingUp, AlertCircle, CheckCircle, DollarSign, Plus, Volleyball, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { FormaPagamento, Esporte } from '@/lib/types';

export default function Dashboard() {
  const { alunos, pagamentos, addAluno, marcarComoPago } = useStore();
  const [openNovoAluno, setOpenNovoAluno] = useState(false);
  const [openRegistrarPagamento, setOpenRegistrarPagamento] = useState(false);

  // Form state para novo aluno
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [plano, setPlano] = useState('');
  const [valorMensal, setValorMensal] = useState('');
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>('pix');
  const [esporte, setEsporte] = useState<Esporte>('futevolei');

  // Form state para registrar pagamento
  const [alunoSelecionado, setAlunoSelecionado] = useState('');

  const resetFormAluno = () => {
    setNome('');
    setTelefone('');
    setPlano('');
    setValorMensal('');
    setFormaPagamento('pix');
    setEsporte('futevolei');
  };

  const resetFormPagamento = () => {
    setAlunoSelecionado('');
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
    resetFormAluno();
  };

  const handleRegistrarPagamento = () => {
    if (!alunoSelecionado) return;
    const mesAtual = format(new Date(), 'yyyy-MM');
    marcarComoPago(alunoSelecionado, mesAtual);
    setOpenRegistrarPagamento(false);
    resetFormPagamento();
  };

  // Calcular métricas
  const metrics = useMemo(() => {
    const hoje = new Date();
    const mesAtual = format(hoje, 'yyyy-MM');

    // Total de alunos ativos
    const totalAlunosAtivos = alunos.filter((a) => a.ativo).length;

    // Faturamento previsto (soma de todos os alunos ativos)
    const faturamentoPrevisto = alunos
      .filter((a) => a.ativo)
      .reduce((sum, a) => sum + a.valorMensal, 0);

    // Faturamento recebido (pagamentos do mês atual com status "pago")
    const faturamentoRecebido = pagamentos
      .filter((p) => p.mesReferencia === mesAtual && p.status === 'pago')
      .reduce((sum, p) => sum + p.valorPago, 0);

    // Inadimplentes (alunos ativos sem pagamento no mês ou com status pendente/atrasado)
    const alunosComPagamento = pagamentos
      .filter((p) => p.mesReferencia === mesAtual && p.status === 'pago')
      .map((p) => p.alunoId);
    
    const inadimplentes = alunos.filter(
      (a) => a.ativo && !alunosComPagamento.includes(a.id)
    ).length;

    // Taxa de recebimento
    const taxaRecebimento = faturamentoPrevisto > 0 
      ? Math.round((faturamentoRecebido / faturamentoPrevisto) * 100) 
      : 0;

    return {
      totalAlunosAtivos,
      faturamentoPrevisto,
      faturamentoRecebido,
      inadimplentes,
      taxaRecebimento,
    };
  }, [alunos, pagamentos]);

  const cards = [
    {
      title: 'Alunos Ativos',
      value: metrics.totalAlunosAtivos,
      icon: Users,
      color: 'from-teal-500 to-cyan-600',
      bgColor: 'bg-teal-50',
      textColor: 'text-teal-700',
    },
    {
      title: 'Faturamento Previsto',
      value: `R$ ${metrics.faturamentoPrevisto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      icon: TrendingUp,
      color: 'from-emerald-500 to-green-600',
      bgColor: 'bg-emerald-50',
      textColor: 'text-emerald-700',
    },
    {
      title: 'Faturamento Recebido',
      value: `R$ ${metrics.faturamentoRecebido.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
      icon: CheckCircle,
      color: 'from-green-500 to-emerald-600',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700',
    },
    {
      title: 'Inadimplentes',
      value: metrics.inadimplentes,
      icon: AlertCircle,
      color: 'from-orange-500 to-red-600',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-700',
    },
    {
      title: 'Taxa de Recebimento',
      value: `${metrics.taxaRecebimento}%`,
      icon: DollarSign,
      color: 'from-purple-500 to-pink-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700',
    },
  ];

  // Alunos sem pagamento no mês atual
  const mesAtual = format(new Date(), 'yyyy-MM');
  const alunosComPagamento = pagamentos
    .filter((p) => p.mesReferencia === mesAtual && p.status === 'pago')
    .map((p) => p.alunoId);
  
  const alunosSemPagamento = alunos.filter(
    (a) => a.ativo && !alunosComPagamento.includes(a.id)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Dashboard
        </h1>
        <p className="text-gray-600">
          Visão geral da sua gestão de futevôlei
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.title}
              className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {card.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${card.bgColor}`}>
                  <Icon className={`w-5 h-5 ${card.textColor}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <p className="text-3xl font-bold text-gray-900">
                    {card.value}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl">Ações Rápidas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Botão Novo Aluno */}
            <Dialog open={openNovoAluno} onOpenChange={(open) => {
              setOpenNovoAluno(open);
              if (!open) resetFormAluno();
            }}>
              <DialogTrigger asChild>
                <button className="p-4 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 text-white hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                  <Users className="w-6 h-6 mb-2" />
                  <p className="font-semibold">Novo Aluno</p>
                </button>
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

            {/* Botão Registrar Pagamento */}
            <Dialog open={openRegistrarPagamento} onOpenChange={(open) => {
              setOpenRegistrarPagamento(open);
              if (!open) resetFormPagamento();
            }}>
              <DialogTrigger asChild>
                <button className="p-4 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 text-white hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                  <TrendingUp className="w-6 h-6 mb-2" />
                  <p className="font-semibold">Registrar Pagamento</p>
                </button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Registrar Pagamento</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Selecione o Aluno</Label>
                    <Select value={alunoSelecionado} onValueChange={setAlunoSelecionado}>
                      <SelectTrigger>
                        <SelectValue placeholder="Escolha um aluno" />
                      </SelectTrigger>
                      <SelectContent>
                        {alunosSemPagamento.length === 0 ? (
                          <div className="p-4 text-center text-gray-500 text-sm">
                            Todos os alunos já pagaram este mês
                          </div>
                        ) : (
                          alunosSemPagamento.map(aluno => (
                            <SelectItem key={aluno.id} value={aluno.id}>
                              <div className="flex flex-col">
                                <span className="font-semibold">{aluno.nome}</span>
                                <span className="text-xs text-gray-500">
                                  R$ {aluno.valorMensal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </span>
                              </div>
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={handleRegistrarPagamento}
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-600"
                    disabled={!alunoSelecionado}
                  >
                    Confirmar Pagamento
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
