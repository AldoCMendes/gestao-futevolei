'use client';

import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Clock, Users, Trash2, UserPlus, X, Volleyball, Trophy, MapPin, Timer, AlertTriangle, Edit } from 'lucide-react';
import { useState } from 'react';
import { DiaSemana, NivelTurma, TipoAula } from '@/lib/types';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';

const diasSemana: { value: DiaSemana; label: string }[] = [
  { value: 'segunda', label: 'Segunda-feira' },
  { value: 'terca', label: 'Terça-feira' },
  { value: 'quarta', label: 'Quarta-feira' },
  { value: 'quinta', label: 'Quinta-feira' },
  { value: 'sexta', label: 'Sexta-feira' },
  { value: 'sabado', label: 'Sábado' },
  { value: 'domingo', label: 'Domingo' },
];

const horarios = [
  '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
  '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
  '18:00', '19:00', '20:00', '21:00', '22:00'
];

const tiposAula: { value: TipoAula; label: string; icon: any; color: string }[] = [
  { value: 'futevolei', label: 'Futevôlei', icon: Volleyball, color: 'text-yellow-600' },
  { value: 'beach-tennis', label: 'Beach Tennis', icon: Trophy, color: 'text-green-600' },
  { value: 'aluguel-quadra', label: 'Aluguel de Quadra', icon: Clock, color: 'text-blue-600' },
  { value: 'dayuse', label: 'Day Use', icon: MapPin, color: 'text-purple-600' },
];

const quadrasDisponiveis = [1, 2, 3, 4, 5];

export default function AulasPage() {
  const { aulas, alunos, addAula, updateAula, deleteAula } = useStore();
  const [openNovaAula, setOpenNovaAula] = useState(false);
  const [openVincularAluno, setOpenVincularAluno] = useState(false);
  const [openEditarAula, setOpenEditarAula] = useState(false);
  const [aulaSelected, setAulaSelected] = useState<string | null>(null);
  const [conflictWarning, setConflictWarning] = useState<string | null>(null);
  const [diaPreSelecionado, setDiaPreSelecionado] = useState<DiaSemana | null>(null);

  // Form state
  const [diaSemana, setDiaSemana] = useState<DiaSemana>('segunda');
  const [horario, setHorario] = useState('08:00');
  const [professor, setProfessor] = useState('');
  const [nivel, setNivel] = useState<NivelTurma>('iniciante');
  const [tipoAula, setTipoAula] = useState<TipoAula>('futevolei');
  const [capacidade, setCapacidade] = useState('20');
  const [duracao, setDuracao] = useState('1');
  const [quadra, setQuadra] = useState('1');
  const [nomeResponsavel, setNomeResponsavel] = useState('');
  const [telefoneResponsavel, setTelefoneResponsavel] = useState('');
  const [aulaFixa, setAulaFixa] = useState(false);

  const resetForm = () => {
    setDiaSemana(diaPreSelecionado || 'segunda');
    setHorario('08:00');
    setProfessor('');
    setNivel('iniciante');
    setTipoAula('futevolei');
    setCapacidade('20');
    setDuracao('1');
    setQuadra('1');
    setNomeResponsavel('');
    setTelefoneResponsavel('');
    setAulaFixa(false);
    setConflictWarning(null);
  };

  // Verificar conflito de horário e quadra
  const verificarConflito = (dia: DiaSemana, hora: string, quadraNum: string, aulaIdExcluir?: string) => {
    const conflito = aulas.find(a => 
      a.id !== aulaIdExcluir &&
      a.diaSemana === dia && 
      a.horario === hora && 
      a.quadra === parseInt(quadraNum) &&
      a.ativa
    );
    
    if (conflito) {
      const tipoInfo = getTipoAulaInfo(conflito.tipoAula);
      return `⚠️ ATENÇÃO: Já existe um agendamento (${tipoInfo.label}) neste horário e quadra!`;
    }
    return null;
  };

  const handleCriarAula = () => {
    // Verificar conflito antes de criar
    const conflito = verificarConflito(diaSemana, horario, quadra);
    if (conflito) {
      setConflictWarning(conflito);
      return;
    }

    const novaAula = {
      id: `aula-${Date.now()}`,
      diaSemana,
      horario,
      professor: (tipoAula === 'futevolei' || tipoAula === 'beach-tennis') ? (professor || undefined) : undefined,
      nivel,
      tipoAula,
      alunosMatriculados: [],
      capacidadeMaxima: (tipoAula === 'futevolei' || tipoAula === 'beach-tennis') ? (parseInt(capacidade) || undefined) : undefined,
      ativa: true,
      duracao: parseFloat(duracao) * 60 || 60,
      quadra: parseInt(quadra) || 1,
      nomeResponsavel: (tipoAula === 'dayuse' || tipoAula === 'aluguel-quadra') ? nomeResponsavel : undefined,
      telefoneResponsavel: (tipoAula === 'dayuse' || tipoAula === 'aluguel-quadra') ? telefoneResponsavel : undefined,
      aulaFixa: (tipoAula === 'futevolei' || tipoAula === 'beach-tennis') ? aulaFixa : false,
    };
    addAula(novaAula);
    setOpenNovaAula(false);
    setDiaPreSelecionado(null);
    resetForm();
  };

  const handleEditarAula = () => {
    if (!aulaSelected) return;
    
    // Verificar conflito antes de editar
    const conflito = verificarConflito(diaSemana, horario, quadra, aulaSelected);
    if (conflito) {
      setConflictWarning(conflito);
      return;
    }

    updateAula(aulaSelected, {
      diaSemana,
      horario,
      professor: (tipoAula === 'futevolei' || tipoAula === 'beach-tennis') ? (professor || undefined) : undefined,
      nivel,
      tipoAula,
      capacidadeMaxima: (tipoAula === 'futevolei' || tipoAula === 'beach-tennis') ? (parseInt(capacidade) || undefined) : undefined,
      duracao: parseFloat(duracao) * 60 || 60,
      quadra: parseInt(quadra) || 1,
      nomeResponsavel: (tipoAula === 'dayuse' || tipoAula === 'aluguel-quadra') ? nomeResponsavel : undefined,
      telefoneResponsavel: (tipoAula === 'dayuse' || tipoAula === 'aluguel-quadra') ? telefoneResponsavel : undefined,
      aulaFixa: (tipoAula === 'futevolei' || tipoAula === 'beach-tennis') ? aulaFixa : false,
    });
    setOpenEditarAula(false);
    setAulaSelected(null);
    resetForm();
  };

  const abrirEdicao = (aula: any) => {
    setAulaSelected(aula.id);
    setDiaSemana(aula.diaSemana);
    setHorario(aula.horario);
    setProfessor(aula.professor || '');
    setNivel(aula.nivel);
    setTipoAula(aula.tipoAula);
    setCapacidade(aula.capacidadeMaxima?.toString() || '20');
    setDuracao(((aula.duracao || 60) / 60).toString());
    setQuadra(aula.quadra?.toString() || '1');
    setNomeResponsavel(aula.nomeResponsavel || '');
    setTelefoneResponsavel(aula.telefoneResponsavel || '');
    setAulaFixa(aula.aulaFixa || false);
    setConflictWarning(null);
    setOpenEditarAula(true);
  };

  const abrirNovaTarefaDia = (dia: DiaSemana) => {
    setDiaPreSelecionado(dia);
    setDiaSemana(dia);
    setOpenNovaAula(true);
  };

  const handleVincularAluno = (alunoId: string) => {
    if (!aulaSelected) return;
    const aula = aulas.find(a => a.id === aulaSelected);
    if (!aula) return;

    // Adicionar aluno na aula
    if (!aula.alunosMatriculados.includes(alunoId)) {
      updateAula(aulaSelected, {
        alunosMatriculados: [...aula.alunosMatriculados, alunoId]
      });
    }

    // Adicionar aula no aluno
    const aluno = alunos.find(a => a.id === alunoId);
    if (aluno && !aluno.aulasVinculadas.includes(aulaSelected)) {
      const updatedAluno = {
        ...aluno,
        aulasVinculadas: [...aluno.aulasVinculadas, aulaSelected]
      };
      // Atualizar aluno através do store
      useStore.getState().updateAluno(alunoId, { aulasVinculadas: updatedAluno.aulasVinculadas });
    }
  };

  const handleDesvincularAluno = (aulaId: string, alunoId: string) => {
    const aula = aulas.find(a => a.id === aulaId);
    if (!aula) return;

    // Remover aluno da aula
    updateAula(aulaId, {
      alunosMatriculados: aula.alunosMatriculados.filter(id => id !== alunoId)
    });

    // Remover aula do aluno
    const aluno = alunos.find(a => a.id === alunoId);
    if (aluno) {
      useStore.getState().updateAluno(alunoId, {
        aulasVinculadas: aluno.aulasVinculadas.filter(id => id !== aulaId)
      });
    }
  };

  // Organizar aulas por dia e horário
  const aulasPorDia = diasSemana.map(dia => ({
    dia: dia.label,
    value: dia.value,
    aulas: aulas
      .filter(a => a.diaSemana === dia.value && a.ativa)
      .sort((a, b) => a.horario.localeCompare(b.horario))
  }));

  const getTipoAulaInfo = (tipo: TipoAula) => {
    return tiposAula.find(t => t.value === tipo) || tiposAula[0];
  };

  const isDayUseOuAluguel = tipoAula === 'dayuse' || tipoAula === 'aluguel-quadra';
  const isAulaRegular = tipoAula === 'futevolei' || tipoAula === 'beach-tennis';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Gestão de Agendamentos
          </h1>
          <p className="text-gray-600">
            Calendário semanal de agendamentos e alunos matriculados
          </p>
        </div>
        <Dialog open={openNovaAula} onOpenChange={(open) => {
          setOpenNovaAula(open);
          if (!open) {
            setDiaPreSelecionado(null);
            resetForm();
          }
        }}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-600 hover:to-cyan-700">
              <Plus className="w-4 h-4 mr-2" />
              Nova Tarefa
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Criar Nova Tarefa</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {conflictWarning && (
                <Alert variant="destructive" className="bg-orange-50 border-orange-300">
                  <AlertTriangle className="h-4 w-4 text-orange-600" />
                  <AlertDescription className="text-orange-800">
                    {conflictWarning}
                  </AlertDescription>
                </Alert>
              )}
              
              <div className="space-y-2">
                <Label>Tipo de Aula</Label>
                <Select value={tipoAula} onValueChange={(v) => {
                  setTipoAula(v as TipoAula);
                  setConflictWarning(null);
                }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {tiposAula.map(tipo => {
                      const Icon = tipo.icon;
                      return (
                        <SelectItem key={tipo.value} value={tipo.value}>
                          <div className="flex items-center gap-2">
                            <Icon className={`w-4 h-4 ${tipo.color}`} />
                            {tipo.label}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Dia da Semana</Label>
                <Select value={diaSemana} onValueChange={(v) => {
                  setDiaSemana(v as DiaSemana);
                  setConflictWarning(null);
                }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {diasSemana.map(dia => (
                      <SelectItem key={dia.value} value={dia.value}>
                        {dia.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Horário</Label>
                <Select value={horario} onValueChange={(v) => {
                  setHorario(v);
                  setConflictWarning(null);
                }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {horarios.map(h => (
                      <SelectItem key={h} value={h}>{h}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Duração (horas)</Label>
                <Input
                  type="number"
                  step="0.5"
                  value={duracao}
                  onChange={(e) => setDuracao(e.target.value)}
                  placeholder="1"
                />
              </div>
              
              <div className="space-y-2">
                <Label>Quadra (1-5)</Label>
                <Select value={quadra} onValueChange={(v) => {
                  setQuadra(v);
                  setConflictWarning(null);
                }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {quadrasDisponiveis.map(q => (
                      <SelectItem key={q} value={q.toString()}>
                        Quadra {q}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Campos específicos para Day Use e Aluguel */}
              {isDayUseOuAluguel && (
                <>
                  <div className="space-y-2">
                    <Label>Nome do Responsável</Label>
                    <Input
                      value={nomeResponsavel}
                      onChange={(e) => setNomeResponsavel(e.target.value)}
                      placeholder="Nome completo"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Telefone do Responsável</Label>
                    <Input
                      value={telefoneResponsavel}
                      onChange={(e) => setTelefoneResponsavel(e.target.value)}
                      placeholder="(00) 00000-0000"
                    />
                  </div>
                </>
              )}

              {/* Campos específicos para Aulas Regulares */}
              {isAulaRegular && (
                <>
                  <div className="space-y-2">
                    <Label>Professor (opcional)</Label>
                    <Input
                      value={professor}
                      onChange={(e) => setProfessor(e.target.value)}
                      placeholder="Nome do professor"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Nível da Turma</Label>
                    <Select value={nivel} onValueChange={(v) => setNivel(v as NivelTurma)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="iniciante">Iniciante</SelectItem>
                        <SelectItem value="intermediario">Intermediário</SelectItem>
                        <SelectItem value="avancado">Avançado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Capacidade Máxima (opcional)</Label>
                    <Input
                      type="number"
                      value={capacidade}
                      onChange={(e) => setCapacidade(e.target.value)}
                      placeholder="20"
                    />
                  </div>
                  <div className="flex items-center space-x-2 p-3 bg-teal-50 rounded-lg border border-teal-200">
                    <Checkbox 
                      id="aulaFixa" 
                      checked={aulaFixa}
                      onCheckedChange={(checked) => setAulaFixa(checked as boolean)}
                    />
                    <Label htmlFor="aulaFixa" className="text-sm font-medium cursor-pointer">
                      Aula Fixa (não reinicia semanalmente)
                    </Label>
                  </div>
                </>
              )}

              <Button
                onClick={handleCriarAula}
                className="w-full bg-gradient-to-r from-teal-500 to-cyan-600"
              >
                Criar Tarefa
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Dialog de Edição */}
      <Dialog open={openEditarAula} onOpenChange={(open) => {
        setOpenEditarAula(open);
        if (!open) {
          setAulaSelected(null);
          resetForm();
        }
      }}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar Tarefa</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {conflictWarning && (
              <Alert variant="destructive" className="bg-orange-50 border-orange-300">
                <AlertTriangle className="h-4 w-4 text-orange-600" />
                <AlertDescription className="text-orange-800">
                  {conflictWarning}
                </AlertDescription>
              </Alert>
            )}
            
            <div className="space-y-2">
              <Label>Tipo de Aula</Label>
              <Select value={tipoAula} onValueChange={(v) => {
                setTipoAula(v as TipoAula);
                setConflictWarning(null);
              }}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {tiposAula.map(tipo => {
                    const Icon = tipo.icon;
                    return (
                      <SelectItem key={tipo.value} value={tipo.value}>
                        <div className="flex items-center gap-2">
                          <Icon className={`w-4 h-4 ${tipo.color}`} />
                          {tipo.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Dia da Semana</Label>
              <Select value={diaSemana} onValueChange={(v) => {
                setDiaSemana(v as DiaSemana);
                setConflictWarning(null);
              }}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {diasSemana.map(dia => (
                    <SelectItem key={dia.value} value={dia.value}>
                      {dia.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Horário</Label>
              <Select value={horario} onValueChange={(v) => {
                setHorario(v);
                setConflictWarning(null);
              }}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {horarios.map(h => (
                    <SelectItem key={h} value={h}>{h}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Duração (horas)</Label>
              <Input
                type="number"
                step="0.5"
                value={duracao}
                onChange={(e) => setDuracao(e.target.value)}
                placeholder="1"
              />
            </div>
            
            <div className="space-y-2">
              <Label>Quadra (1-5)</Label>
              <Select value={quadra} onValueChange={(v) => {
                setQuadra(v);
                setConflictWarning(null);
              }}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {quadrasDisponiveis.map(q => (
                    <SelectItem key={q} value={q.toString()}>
                      Quadra {q}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Campos específicos para Day Use e Aluguel */}
            {isDayUseOuAluguel && (
              <>
                <div className="space-y-2">
                  <Label>Nome do Responsável</Label>
                  <Input
                    value={nomeResponsavel}
                    onChange={(e) => setNomeResponsavel(e.target.value)}
                    placeholder="Nome completo"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Telefone do Responsável</Label>
                  <Input
                    value={telefoneResponsavel}
                    onChange={(e) => setTelefoneResponsavel(e.target.value)}
                    placeholder="(00) 00000-0000"
                  />
                </div>
              </>
            )}

            {/* Campos específicos para Aulas Regulares */}
            {isAulaRegular && (
              <>
                <div className="space-y-2">
                  <Label>Professor (opcional)</Label>
                  <Input
                    value={professor}
                    onChange={(e) => setProfessor(e.target.value)}
                    placeholder="Nome do professor"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Nível da Turma</Label>
                  <Select value={nivel} onValueChange={(v) => setNivel(v as NivelTurma)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="iniciante">Iniciante</SelectItem>
                      <SelectItem value="intermediario">Intermediário</SelectItem>
                      <SelectItem value="avancado">Avançado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Capacidade Máxima (opcional)</Label>
                  <Input
                    type="number"
                    value={capacidade}
                    onChange={(e) => setCapacidade(e.target.value)}
                    placeholder="20"
                  />
                </div>
                <div className="flex items-center space-x-2 p-3 bg-teal-50 rounded-lg border border-teal-200">
                  <Checkbox 
                    id="aulaFixaEdit" 
                    checked={aulaFixa}
                    onCheckedChange={(checked) => setAulaFixa(checked as boolean)}
                  />
                  <Label htmlFor="aulaFixaEdit" className="text-sm font-medium cursor-pointer">
                    Aula Fixa (não reinicia semanalmente)
                  </Label>
                </div>
              </>
            )}

            <Button
              onClick={handleEditarAula}
              className="w-full bg-gradient-to-r from-teal-500 to-cyan-600"
            >
              Salvar Alterações
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Calendário Semanal */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {aulasPorDia.map(({ dia, value, aulas: aulasNoDia }) => (
          <Card key={value} className="border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-t-lg">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{dia}</CardTitle>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => abrirNovaTarefaDia(value)}
                  className="bg-white/20 hover:bg-white/30 text-white border-0"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Nova Tarefa
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              {aulasNoDia.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-8">
                  Nenhum agendamento cadastrado
                </p>
              ) : (
                <div className="space-y-3">
                  {aulasNoDia.map(aula => {
                    const alunosNaAula = alunos.filter(a => 
                      aula.alunosMatriculados.includes(a.id)
                    );
                    const tipoInfo = getTipoAulaInfo(aula.tipoAula);
                    const TipoIcon = tipoInfo.icon;
                    const duracaoHoras = (aula.duracao || 60) / 60;
                    const isDayUseOuAluguelCard = aula.tipoAula === 'dayuse' || aula.tipoAula === 'aluguel-quadra';
                    
                    return (
                      <div
                        key={aula.id}
                        className="p-3 bg-gray-50 rounded-lg border border-gray-200 hover:border-teal-300 transition-all"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-teal-600" />
                            <span className="font-semibold text-gray-900">
                              {aula.horario}
                            </span>
                            {aula.aulaFixa && (
                              <span className="text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full font-medium">
                                Fixa
                              </span>
                            )}
                          </div>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => abrirEdicao(aula)}
                              className="h-6 w-6 p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            >
                              <Edit className="w-3 h-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteAula(aula.id)}
                              className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                          <TipoIcon className={`w-4 h-4 ${tipoInfo.color}`} />
                          <span className="text-xs font-semibold text-gray-700">
                            {tipoInfo.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
                          <Timer className="w-3 h-3" />
                          <span>{duracaoHoras}h</span>
                          <span className="mx-1">•</span>
                          <MapPin className="w-3 h-3" />
                          <span>Quadra {aula.quadra || 1}</span>
                        </div>
                        
                        {/* Informações específicas por tipo */}
                        {isDayUseOuAluguelCard ? (
                          <div className="text-xs text-gray-700 space-y-1 mb-2 p-2 bg-white rounded border border-gray-200">
                            {aula.nomeResponsavel && (
                              <div className="flex items-center gap-1">
                                <span className="font-semibold">Responsável:</span>
                                <span>{aula.nomeResponsavel}</span>
                              </div>
                            )}
                            {aula.telefoneResponsavel && (
                              <div className="flex items-center gap-1">
                                <span className="font-semibold">Telefone:</span>
                                <span>{aula.telefoneResponsavel}</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <>
                            <div className="text-xs text-gray-600 mb-2">
                              <span className="inline-block px-2 py-1 bg-teal-100 text-teal-700 rounded">
                                {aula.nivel}
                              </span>
                              {aula.professor && (
                                <span className="ml-2">Prof. {aula.professor}</span>
                              )}
                            </div>
                            <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
                              <div className="flex items-center gap-1">
                                <Users className="w-3 h-3" />
                                <span>{alunosNaAula.length} aluno(s)</span>
                              </div>
                              <Dialog open={openVincularAluno && aulaSelected === aula.id} onOpenChange={(open) => {
                                setOpenVincularAluno(open);
                                if (open) setAulaSelected(aula.id);
                                else setAulaSelected(null);
                              }}>
                                <DialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 px-2 text-teal-600 hover:text-teal-700 hover:bg-teal-50"
                                  >
                                    <UserPlus className="w-3 h-3 mr-1" />
                                    Adicionar
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Vincular Aluno à Aula</DialogTitle>
                                  </DialogHeader>
                                  <div className="space-y-2 max-h-96 overflow-y-auto">
                                    {alunos.filter(a => a.ativo && !aula.alunosMatriculados.includes(a.id)).map(aluno => (
                                      <button
                                        key={aluno.id}
                                        onClick={() => {
                                          handleVincularAluno(aluno.id);
                                          setOpenVincularAluno(false);
                                          setAulaSelected(null);
                                        }}
                                        className="w-full p-3 text-left border rounded-lg hover:bg-teal-50 hover:border-teal-300 transition-all"
                                      >
                                        <p className="font-semibold text-gray-900">{aluno.nome}</p>
                                        <p className="text-xs text-gray-600">{aluno.telefone}</p>
                                      </button>
                                    ))}
                                    {alunos.filter(a => a.ativo && !aula.alunosMatriculados.includes(a.id)).length === 0 && (
                                      <p className="text-center text-gray-500 py-4">
                                        Todos os alunos já estão vinculados
                                      </p>
                                    )}
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </div>
                            {alunosNaAula.length > 0 && (
                              <div className="space-y-1 mt-2 pt-2 border-t border-gray-200">
                                {alunosNaAula.map(aluno => (
                                  <div key={aluno.id} className="flex items-center justify-between text-xs">
                                    <span className="text-gray-700">{aluno.nome}</span>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleDesvincularAluno(aula.id, aluno.id)}
                                      className="h-5 w-5 p-0 text-red-500 hover:text-red-700"
                                    >
                                      <X className="w-3 h-3" />
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
